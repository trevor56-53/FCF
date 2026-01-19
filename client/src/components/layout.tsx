import { Link, useLocation } from "wouter";
import { Flame, Map as MapIcon, Calendar, BookOpen, Menu, X, History, Lock, Users, LogIn, LogOut, UserCog, Shield, LayoutDashboard, ClipboardList, Heart } from "lucide-react";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import woodTexture from "@assets/generated_images/dark_rustic_wood_texture.png";
import { DEFAULT_CONTACT, ContactInfo } from "@/data/siteSettings";
import { useAuth } from "@/hooks/use-auth";
import { canAccess, ROLE_NAMES, ROLE_LEVELS } from "@shared/permissions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout, isLoggingOut } = useAuth();
  const [, navigate] = useLocation();
  
  const userLevel = user?.role ?? ROLE_LEVELS.PUBLIC;
  const isAdmin = canAccess(userLevel, "NATIONAL_ADMIN_PANEL");
  const canManageAccounts = canAccess(userLevel, "VIEW_ACCOUNTS");
  const userRoleName = user ? (ROLE_NAMES[user.role] || `Level ${user.role}`) : null;

  const { data: settingsData } = useQuery({
    queryKey: ["/api/settings"],
    queryFn: async () => {
      const res = await fetch("/api/settings");
      if (!res.ok) return null;
      return res.json();
    }
  });

  const contact: ContactInfo = settingsData ? {
    email: settingsData.email,
    phone: settingsData.phone,
    address: settingsData.address,
    motto: settingsData.motto,
    mottoTranslation: settingsData.mottoTranslation
  } : DEFAULT_CONTACT;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { href: "/", label: "Home", icon: <Flame className="w-5 h-5" /> },
    { href: "/for-parents", label: "For Parents", icon: <Heart className="w-5 h-5" /> },
    ...(user ? [
      { href: "/service-tracker", label: "Service Tracker", icon: <ClipboardList className="w-5 h-5" /> },
    ] : []),
    { href: "/events", label: "Events", icon: <Calendar className="w-5 h-5" /> },
    { href: "/fcf-docs", label: "Scoring Sheets, Judging Guides, Membership Sign-up Sheets", icon: <BookOpen className="w-5 h-5" /> },
    { href: "/resources", label: "Achievements", icon: <BookOpen className="w-5 h-5" /> },
    { href: "/leadership", label: "Leadership", icon: <Users className="w-5 h-5" /> },
    { href: "/trail", label: "Trail of the Grizzly", icon: <MapIcon className="w-5 h-5" /> },
    { href: "/about", label: "About FCF", icon: <Flame className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary selection:text-white flex flex-col">
      {/* Navigation */}
      <nav
        className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 border-b border-white/10 ${
          isScrolled ? "bg-background/95 backdrop-blur-md py-3 shadow-lg" : "bg-transparent py-6"
        }`}
      >
        <div className="container mx-auto px-6 flex justify-between items-center pointer-events-auto">
          <div className="flex items-center gap-4">
            <Link href="/">
              <div className="flex items-center gap-2 group cursor-pointer relative z-[110]">
                <div className="p-2 bg-primary/20 rounded-full border border-primary/50 group-hover:bg-primary/40 transition-colors">
                  <Flame className="w-6 h-6 text-primary animate-pulse" />
                </div>
                <span className="text-xl font-display font-bold tracking-widest text-white uppercase group-hover:text-primary transition-colors">
                  FCF
                </span>
              </div>
            </Link>
            {user && (
              <Link href="/dashboard">
                <div className="flex items-center gap-1.5 text-white/80 hover:text-primary transition-colors px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded border border-white/10 relative z-[110] cursor-pointer" data-testid="button-my-dashboard-nav">
                  <LayoutDashboard className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wide">My Dashboard</span>
                </div>
              </Link>
            )}
            {isAdmin && (
              <Link href="/admin">
                <div className="text-white/20 hover:text-primary transition-colors p-1 relative z-[110] cursor-pointer" aria-label="Admin Dashboard">
                  <Lock className="w-4 h-4" />
                </div>
              </Link>
            )}
            {canManageAccounts && (
              <Link href="/accounts">
                <div className="flex items-center gap-1 text-white/50 hover:text-primary transition-colors p-1 relative z-[110] cursor-pointer text-xs uppercase tracking-wide" aria-label="Accounts" data-testid="button-accounts">
                  <UserCog className="w-4 h-4" />
                  <span className="hidden md:inline">Accounts</span>
                </div>
              </Link>
            )}
            {user && userRoleName && (
              <Badge className="hidden md:flex bg-amber-900/50 text-amber-300 border border-amber-700/50 text-[10px] uppercase tracking-wide" data-testid="badge-access-level">
                <Shield className="w-3 h-3 mr-1" />
                {userRoleName}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-4">
            <Link href="/chapters">
              <div className="hidden sm:flex bg-white/10 hover:bg-white/20 text-white font-bold py-2 px-6 rounded-sm uppercase tracking-wider transition-all border border-white/20 items-center gap-2 cursor-pointer">
                <MapIcon className="w-4 h-4" /> Map
              </div>
            </Link>
            
            {user ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={async () => {
                  await logout();
                  navigate("/");
                }}
                disabled={isLoggingOut}
                className="hidden sm:flex items-center gap-2 text-white/80 hover:text-white hover:bg-white/10 border border-white/20 relative z-[110]"
                data-testid="button-logout"
              >
                <LogOut className="w-4 h-4" />
                <span className="text-xs uppercase tracking-wide">{isLoggingOut ? "..." : "Logout"}</span>
              </Button>
            ) : (
              <Link href="/login">
                <Button
                  variant="ghost"
                  size="sm"
                  className="hidden sm:flex items-center gap-2 text-white/80 hover:text-white hover:bg-white/10 border border-white/20 relative z-[110]"
                  data-testid="button-login"
                >
                  <LogIn className="w-4 h-4" />
                  <span className="text-xs uppercase tracking-wide">Login</span>
                </Button>
              </Link>
            )}
            
            <button 
              className="flex items-center gap-3 bg-primary hover:bg-primary/90 text-white font-bold py-2 px-5 rounded-sm uppercase tracking-widest transition-all group relative z-[110] shadow-lg shadow-primary/20"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <span className="hidden md:inline text-xs tracking-[0.2em]">Menu</span>
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Retractable Sidebar Nav */}
        <div className={`fixed inset-0 z-[90] transition-all duration-500 ${mobileMenuOpen ? "visible" : "invisible"}`}>
          {/* Backdrop */}
          <div 
            className={`absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity duration-500 ${mobileMenuOpen ? "opacity-100" : "opacity-0"}`}
            onClick={() => setMobileMenuOpen(false)}
          />
          
          {/* Side Drawer */}
          <div className={`absolute top-0 right-0 h-full w-full max-w-sm bg-[#1a1410] border-l border-white/10 shadow-2xl transition-transform duration-500 transform ${mobileMenuOpen ? "translate-x-0" : "translate-x-full"} flex flex-col overflow-y-auto overscroll-contain`}>
            <div 
              className="absolute inset-0 opacity-5 pointer-events-none"
              style={{
                backgroundImage: `url(${woodTexture})`,
                backgroundSize: 'cover'
              }}
            />
            
            <div className="p-8 flex-grow flex flex-col justify-start pt-20 relative z-10">
              <div className="mb-12">
                <p className="text-primary font-bold uppercase tracking-[0.3em] text-xs mb-2">The Frontier Awaits</p>
                <h2 className="text-3xl font-display font-bold text-white uppercase">Navigation</h2>
                <div className="w-12 h-1 bg-primary mt-4" />
              </div>

              <div className="space-y-2">
                {navLinks.map((link) => (
                  <Link key={link.href} href={link.href}>
                    <div 
                      className={`flex items-center gap-4 py-4 px-6 rounded transition-all cursor-pointer group ${
                        location === link.href ? "bg-primary text-white" : "text-gray-400 hover:text-white hover:bg-white/5"
                      }`}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <span className={`${location === link.href ? "text-white" : "text-primary"} group-hover:scale-110 transition-transform`}>
                        {link.icon || <Flame className="w-5 h-5" />}
                      </span>
                      <span className="text-lg font-display font-bold uppercase tracking-widest">{link.label}</span>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="mt-12 space-y-4">
                <Link href="/chapters">
                  <div 
                    className="md:hidden w-full flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-bold py-4 rounded-sm uppercase tracking-wider transition-all border border-white/20 cursor-pointer"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <MapIcon className="w-5 h-5" /> Find a Chapter
                  </div>
                </Link>
                <Link href="/trail">
                  <div 
                    className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-sm uppercase tracking-wider transition-all shadow-lg shadow-primary/20 cursor-pointer"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Join the Brotherhood
                  </div>
                </Link>
                
                {user ? (
                  <button
                    onClick={async () => {
                      setMobileMenuOpen(false);
                      await logout();
                      navigate("/");
                    }}
                    disabled={isLoggingOut}
                    className="w-full flex items-center justify-center gap-2 bg-red-900/50 hover:bg-red-900 text-white font-bold py-4 rounded-sm uppercase tracking-wider transition-all border border-red-800/50 cursor-pointer"
                    data-testid="button-logout-mobile"
                  >
                    <LogOut className="w-5 h-5" />
                    {isLoggingOut ? "Logging out..." : "Logout"}
                  </button>
                ) : (
                  <Link href="/login">
                    <div 
                      className="w-full flex items-center justify-center gap-2 bg-green-800/50 hover:bg-green-800 text-white font-bold py-4 rounded-sm uppercase tracking-wider transition-all border border-green-700/50 cursor-pointer"
                      onClick={() => setMobileMenuOpen(false)}
                      data-testid="button-login-mobile"
                    >
                      <LogIn className="w-5 h-5" /> Login
                    </div>
                  </Link>
                )}
              </div>
            </div>

            <div className="p-8 border-t border-white/5 relative z-10 text-center">
              <p className="text-[10px] text-gray-500 uppercase tracking-widest">© {new Date().getFullYear()} Frontiersmen Camping Fellowship</p>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow pt-28 md:pt-32 relative z-0">{children}</main>

      {/* Footer */}
      <footer 
        className="relative text-white py-16 border-t border-white/10"
        style={{
          backgroundImage: `linear-gradient(to top, rgba(0,0,0,0.9), rgba(0,0,0,0.7)), url(${woodTexture})`,
          backgroundSize: 'cover'
        }}
      >
        <div className="container mx-auto px-6 grid md:grid-cols-4 gap-12">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Flame className="w-8 h-8 text-primary" />
              <span className="text-2xl font-display font-bold">FCF</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Developing men and boys through frontier skills, Christian brotherhood, and meaningful service.
            </p>
          </div>
          
          <div>
            <h4 className="font-display font-bold text-lg mb-6 text-primary">Explore</h4>
            <ul className="space-y-3 text-gray-400 text-sm">
              <li><Link href="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link href="/for-parents" className="hover:text-white transition-colors">For Parents</Link></li>
              <li><Link href="/safety" className="hover:text-white transition-colors">Safety & Supervision</Link></li>
              <li><Link href="/trail" className="hover:text-white transition-colors">Trail of the Grizzly</Link></li>
              <li><Link href="/history" className="hover:text-white transition-colors">History Archive</Link></li>
              <li><Link href="/resources" className="hover:text-white transition-colors">Resources</Link></li>
              <li><Link href="/fcf-docs" className="hover:text-white transition-colors">FCF Docs</Link></li>
              <li><Link href="/events" className="hover:text-white transition-colors">Events</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-lg mb-6 text-primary">Contact</h4>
            <ul className="space-y-3 text-gray-400 text-sm">
              <li><Link href="/chapters" className="hover:text-white transition-colors">Find a Chapter</Link></li>
              <li>District Leaders</li>
              <li>National Office</li>
              <li>{contact.email}</li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-lg mb-6 text-primary">Motto</h4>
            <p className="text-xl font-display italic text-white/90">"{contact.motto}"</p>
            <p className="text-sm text-primary mt-2 uppercase tracking-widest font-bold">{contact.mottoTranslation}</p>
          </div>
        </div>
        <div className="container mx-auto px-6 mt-16 pt-8 border-t border-white/10 text-center text-gray-500 text-xs">
          © {new Date().getFullYear()} Frontiersmen Camping Fellowship. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
