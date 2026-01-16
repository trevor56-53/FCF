import { Link, useLocation } from "wouter";
import { Flame, Map, Calendar, BookOpen, Menu, X, History, Lock } from "lucide-react";
import { useState, useEffect } from "react";
import woodTexture from "@assets/generated_images/dark_rustic_wood_texture.png";
import { DEFAULT_CONTACT, ContactInfo } from "@/data/siteSettings";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contact, setContact] = useState<ContactInfo>(DEFAULT_CONTACT);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem("fcf_site_contact");
    if (saved) {
      setContact(JSON.parse(saved));
    }
  }, []);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/events", label: "Events" },
    { href: "/fcf-docs", label: "FCF Docs" },
    { href: "/resources", label: "Resources" },
    { href: "/leadership", label: "Leadership" },
    { href: "/trail", label: "Trail of the Grizzly" },
    { href: "/about", label: "About FCF" },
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
              <a className="flex items-center gap-2 group cursor-pointer relative z-[110]">
                <div className="p-2 bg-primary/20 rounded-full border border-primary/50 group-hover:bg-primary/40 transition-colors">
                  <Flame className="w-6 h-6 text-primary animate-pulse" />
                </div>
                <span className="text-xl font-display font-bold tracking-widest text-white uppercase group-hover:text-primary transition-colors">
                  FCF
                </span>
              </a>
            </Link>
            <Link href="/admin">
              <a className="text-white/20 hover:text-primary transition-colors p-1 relative z-[110]" aria-label="Admin Dashboard">
                <Lock className="w-4 h-4" />
              </a>
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8 relative z-[110]">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                <a
                  className={`text-sm font-medium tracking-wide transition-colors uppercase ${
                    location === link.href
                      ? "text-primary font-bold border-b-2 border-primary pb-1"
                      : "text-gray-300 hover:text-white"
                  }`}
                >
                  {link.label}
                </a>
              </Link>
            ))}
            <Link href="/chapters">
              <a className="bg-white/10 hover:bg-white/20 text-white font-bold py-2 px-6 rounded-sm uppercase tracking-wider transition-all border border-white/20 flex items-center gap-2">
                <Map className="w-4 h-4" /> Map
              </a>
            </Link>
            <Link href="/trail">
              <a className="bg-primary hover:bg-primary/90 text-white font-bold py-2 px-6 rounded-sm uppercase tracking-wider transition-all transform hover:scale-105 shadow-lg shadow-primary/20">
                Join Now
              </a>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden text-white relative z-[110]"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-background border-b border-border p-6 flex flex-col gap-4 animate-in slide-in-from-top-5 z-[100]">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                <a 
                  className="text-lg font-medium text-white py-2 border-b border-white/5"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </a>
              </Link>
            ))}
            <Link href="/trail">
              <a 
                className="bg-primary text-center text-white font-bold py-3 px-6 rounded-sm uppercase tracking-wider mt-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Join Now
              </a>
            </Link>
          </div>
        )}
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
              <li><Link href="/"><a className="hover:text-white transition-colors">Home</a></Link></li>
              <li><Link href="/trail"><a className="hover:text-white transition-colors">Trail of the Grizzly</a></Link></li>
              <li><Link href="/history"><a className="hover:text-white transition-colors">History Archive</a></Link></li>
              <li><Link href="/resources"><a className="hover:text-white transition-colors">Resources</a></Link></li>
              <li><Link href="/fcf-docs"><a className="hover:text-white transition-colors">FCF Docs</a></Link></li>
              <li><Link href="/events"><a className="hover:text-white transition-colors">Events</a></Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-lg mb-6 text-primary">Contact</h4>
            <ul className="space-y-3 text-gray-400 text-sm">
              <li><Link href="/chapters"><a className="hover:text-white transition-colors">Find a Chapter</a></Link></li>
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
