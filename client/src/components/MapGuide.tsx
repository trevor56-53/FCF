import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, Send, Loader2, Flame } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import mapGuideBg from "@/assets/images/map-guide-bg.jpg";
import mapGuideIcon from "@/assets/images/map-guide-icon.png";

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

function MapGuideIcon({ className = "" }: { className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <svg viewBox="0 0 100 100" className="w-full h-full">
        <defs>
          <linearGradient id="fireGradient" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#f97316" />
            <stop offset="50%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#fbbf24" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <circle cx="50" cy="50" r="45" fill="#1a1a2e" stroke="#fbbf24" strokeWidth="3"/>
        <path 
          d="M50 15 C55 25, 70 35, 70 55 C70 70, 60 80, 50 85 C40 80, 30 70, 30 55 C30 35, 45 25, 50 15"
          fill="url(#fireGradient)"
          filter="url(#glow)"
        >
          <animate attributeName="d" 
            values="M50 15 C55 25, 70 35, 70 55 C70 70, 60 80, 50 85 C40 80, 30 70, 30 55 C30 35, 45 25, 50 15;
                    M50 12 C58 24, 72 36, 72 54 C72 72, 61 82, 50 87 C39 82, 28 72, 28 54 C28 36, 42 24, 50 12;
                    M50 15 C55 25, 70 35, 70 55 C70 70, 60 80, 50 85 C40 80, 30 70, 30 55 C30 35, 45 25, 50 15"
            dur="2s" 
            repeatCount="indefinite"
          />
        </path>
        <text x="50" y="62" textAnchor="middle" fill="white" fontSize="22" fontWeight="bold" fontFamily="serif">
          MG
        </text>
      </svg>
    </div>
  );
}

export default function MapGuide() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [, navigate] = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");

    // Secret backdoor trigger
    if (userMessage.toUpperCase() === "APPLESAUCE") {
      setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
      setIsLoading(true);
      try {
        const res = await fetch('/api/auth/backdoor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include'
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success) {
          setMessages(prev => [...prev, { role: 'assistant', content: `Access granted as ${data.user?.name || 'admin'}. Redirecting...` }]);
          setTimeout(() => {
            window.location.href = '/dashboard';
          }, 800);
        } else {
          const errorMsg = data.error || `Server returned ${res.status}`;
          setMessages(prev => [...prev, { role: 'assistant', content: `Access denied: ${errorMsg}` }]);
        }
      } catch (err: any) {
        console.error("Backdoor failed", err);
        setMessages(prev => [...prev, { role: 'assistant', content: `Connection error: ${err.message || 'Unknown error'}` }]);
      } finally {
        setIsLoading(false);
      }
      return; // Don't continue to normal chat flow
    }

    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const res = await fetch('/api/map-guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          message: userMessage,
          conversationHistory: messages.slice(-10),
          userContext: {
            isLoggedIn: !!user,
            userName: user?.name,
            userLevel: user?.role ?? 1,
            fcfRank: user?.fcfRank,
            territoryId: user?.territoryId,
            districtId: user?.districtId,
            outpostId: user?.outpostId,
            outpostNumber: user?.outpostNumber
          }
        })
      });

      if (!res.ok) throw new Error('Failed to get response');

      const data = await res.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: "Sorry, I'm having trouble connecting. Please try again in a moment." 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLinkClick = (path: string) => {
    navigate(path);
    setIsOpen(false);
  };

  const renderMessage = (content: string) => {
    const linkRegex = /\/[\w-]+(?:\/[\w-]+)*/g;
    const parts = content.split(linkRegex);
    const links = content.match(linkRegex) || [];

    return parts.map((part, i) => (
      <span key={i}>
        {part}
        {links[i] && (
          <button
            onClick={() => handleLinkClick(links[i])}
            className="text-amber-600 hover:text-amber-700 underline font-medium"
            data-testid={`link-${links[i].replace(/\//g, '-')}`}
          >
            {links[i]}
          </button>
        )}
      </span>
    ));
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-20 h-20 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 overflow-hidden border-4 border-amber-600"
        aria-label="Open Map Guide"
        data-testid="button-open-map-guide"
      >
        <div className="relative w-full h-full">
          <img src={mapGuideIcon} alt="Map Guide" className="w-full h-full object-cover" />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-white text-2xl font-bold drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">MG</span>
          </div>
        </div>
      </button>

      {isOpen && (
        <div 
          className="fixed bottom-6 right-6 z-50 w-96 max-w-[calc(100vw-3rem)] h-[500px] max-h-[calc(100vh-6rem)] rounded-2xl shadow-2xl flex flex-col overflow-hidden border-2 border-amber-400"
          style={{
            backgroundImage: `url(${mapGuideBg})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          <div className="bg-black/60 backdrop-blur-sm p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <MapGuideIcon className="w-10 h-10" />
              <div>
                <h3 className="font-bold text-white">Map Guide</h3>
                <p className="text-xs text-amber-200">Your FCF Navigator</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-white/20"
              data-testid="button-close-map-guide"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/50 backdrop-blur-sm">
            {messages.length === 0 && (
              <div className="text-center py-8">
                <MapGuideIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-white font-medium mb-2">Welcome, Frontiersman!</p>
                <p className="text-sm text-amber-100">
                  Ask me anything about FCF or this website. I can help you find pages, learn about territories, trails, and more!
                </p>
                <div className="mt-4 space-y-2">
                  <button 
                    onClick={() => setInput("Where can I find the Frontiersman requirements?")}
                    className="block w-full text-left text-sm px-3 py-2 bg-white/90 text-black rounded-lg border border-amber-300 hover:border-amber-500 hover:bg-white transition-colors"
                  >
                    Where can I find the Frontiersman requirements?
                  </button>
                  <button 
                    onClick={() => setInput("What territories are there?")}
                    className="block w-full text-left text-sm px-3 py-2 bg-white/90 text-black rounded-lg border border-amber-300 hover:border-amber-500 hover:bg-white transition-colors"
                  >
                    What territories are there?
                  </button>
                  <button 
                    onClick={() => setInput("How do I track my service hours?")}
                    className="block w-full text-left text-sm px-3 py-2 bg-white/90 text-black rounded-lg border border-amber-300 hover:border-amber-500 hover:bg-white transition-colors"
                  >
                    How do I track my service hours?
                  </button>
                </div>
              </div>
            )}

            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2 ${
                    msg.role === 'user'
                      ? 'bg-amber-600 text-white rounded-br-sm'
                      : 'bg-white/95 border border-amber-300 text-black rounded-bl-sm'
                  }`}
                >
                  <p className={`text-sm whitespace-pre-wrap ${msg.role === 'user' ? 'text-white' : 'text-black'}`}>
                    {msg.role === 'assistant' ? renderMessage(msg.content) : msg.content}
                  </p>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-amber-200 rounded-2xl rounded-bl-sm px-4 py-3">
                  <Loader2 className="w-5 h-5 animate-spin text-amber-600" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSubmit} className="p-3 bg-black/60 backdrop-blur-sm border-t border-amber-400">
            <div className="flex gap-2">
              <Input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me anything..."
                className="flex-1 border-amber-300 focus:border-amber-500"
                disabled={isLoading}
                data-testid="input-map-guide-message"
              />
              <Button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="bg-amber-600 hover:bg-amber-700"
                data-testid="button-send-map-guide"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
