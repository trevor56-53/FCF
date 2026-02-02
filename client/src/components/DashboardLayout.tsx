import { Link, useLocation } from "wouter";
import { useState, useEffect } from "react";
import { useAuth, getRoleLabel } from "@/hooks/use-auth";
import { canAccess, ROLE_LEVELS } from "@shared/permissions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Flame,
  Map as MapIcon,
  Calendar,
  BookOpen,
  Menu,
  X,
  Users,
  LogOut,
  Shield,
  LayoutDashboard,
  ClipboardList,
  Home,
  Wallet,
  Heart,
  Lock,
  UserCog,
} from "lucide-react";
import woodTexture from "@assets/generated_images/dark_rustic_wood_texture.png";
import MapGuide from "@/components/MapGuide";

const isDevelopment = import.meta.env.DEV;

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const SKILL_TRAILS = [
  { key: "tribesman-trail", storageKey: "frontierProgress_tribesman-trail", target: 15 },
  { key: "rifleman-trail", storageKey: "frontierProgress_rifleman-trail", target: 15 },
  { key: "scrivener-trail", storageKey: "frontierProgress_scrivener-trail", target: 15 },
  { key: "cook-trail", storageKey: "frontierProgress_cook-trail", target: 15 },
  { key: "carpenter-trail", storageKey: "frontierProgress_carpenter-trail", target: 15 },
  { key: "blacksmith-trail", storageKey: "frontierProgress_blacksmith-trail", target: 15 },
  { key: "preacher-trail", storageKey: "frontierProgress_preacher-trail", target: 15 },
  { key: "hunter-trail", storageKey: "frontierProgress_hunter-trail", target: 15 },
  { key: "skinner-trail", storageKey: "frontierProgress_skinner-trail", target: 15 },
  { key: "archer-trail", storageKey: "frontierProgress_archer-trail", target: 15 },
  { key: "hawkman-trail", storageKey: "frontierProgress_hawkman-trail", target: 15 },
  { key: "trekker-trail", storageKey: "frontierProgress_trekker-trail", target: 15 },
  { key: "knifeman-trail", storageKey: "frontierProgress_knifeman-trail", target: 15 },
  { key: "soldier-trail", storageKey: "frontierProgress_soldier-trail", target: 15 },
  { key: "musician-trail", storageKey: "frontierProgress_musician-trail", target: 15 },
  { key: "tradesman-trail", storageKey: "frontierProgress_tradesman-trail", target: 15 },
];

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [location, navigate] = useLocation();
  const { user, logout, isLoggingOut } = useAuth();
  const sidebarCollapsed = false;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [completedSkillsCount, setCompletedSkillsCount] = useState(0);

  const userLevel = user?.role ?? ROLE_LEVELS.PUBLIC;
  const isAdmin = canAccess(userLevel, "NATIONAL_ADMIN_PANEL");
  const canManageUsers = canAccess(userLevel, "VIEW_ALL_ACCOUNTS");

  useEffect(() => {
    let count = 0;
    SKILL_TRAILS.forEach(trail => {
      const saved = localStorage.getItem(trail.storageKey);
      try {
        if (saved) {
          const progressObj = JSON.parse(saved);
          if (typeof progressObj === 'object' && progressObj !== null) {
            const completedCount = Object.values(progressObj).filter((status: any) => status === 'completed').length;
            if (completedCount >= trail.target) {
              count++;
            }
          }
        }
      } catch {
        // ignore parse errors
      }
    });
    setCompletedSkillsCount(count);
  }, [location]);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const mainNavLinks = [
    { href: "/dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-5 h-5" /> },
    { href: "/", label: "Home", icon: <Home className="w-5 h-5" /> },
    { href: "/service-tracker", label: "Service Tracker", icon: <ClipboardList className="w-5 h-5" /> },
    { href: "/events", label: "Events", icon: <Calendar className="w-5 h-5" /> },
    { href: "/fcf-docs", label: "Documents", icon: <BookOpen className="w-5 h-5" /> },
    { href: "/resources", label: "Skills", icon: <BookOpen className="w-5 h-5" />, badge: completedSkillsCount > 0 ? completedSkillsCount : undefined },
    { href: "/leadership", label: "Leadership", icon: <Users className="w-5 h-5" /> },
    { href: "/trail", label: "Trail of the Grizzly (Main Story)", icon: <MapIcon className="w-5 h-5" /> },
    { href: "/chapters", label: "Find a Chapter", icon: <MapIcon className="w-5 h-5" /> },
    { href: "/credentials", label: "Credentials", icon: <Wallet className="w-5 h-5" /> },
    ...(isDevelopment ? [{ href: "/mentorship", label: "Mentorship", icon: <Heart className="w-5 h-5" /> }] : []),
  ];

  const adminLinks = [
    ...(canManageUsers ? [{ href: "/accounts", label: "Manage Users", icon: <UserCog className="w-5 h-5" /> }] : []),
    ...(isAdmin ? [{ href: "/admin", label: "Admin Panel", icon: <Lock className="w-5 h-5" /> }] : []),
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      {/* Sidebar - Desktop */}
      <aside
        className={`hidden md:flex flex-col fixed left-0 top-0 h-full bg-[#1a1410] border-r border-amber-900/30 transition-all duration-300 z-50 ${
          sidebarCollapsed ? "w-20" : "w-64"
        }`}
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.85), rgba(0,0,0,0.95)), url(${woodTexture})`,
          backgroundSize: 'cover'
        }}
      >
        {/* Logo */}
        <div className="p-4 border-b border-amber-900/30">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer group">
              <div className="p-2 bg-primary/20 rounded-full border border-primary/50 group-hover:bg-primary/40 transition-colors flex-shrink-0">
                <Flame className="w-5 h-5 text-primary" />
              </div>
              <span className="text-lg font-display font-bold tracking-widest text-white uppercase group-hover:text-primary transition-colors">
                FCF
              </span>
            </div>
          </Link>
        </div>

        {/* User Info */}
        {user && !sidebarCollapsed && (
          <div className="p-4 border-b border-amber-900/30">
            <p className="text-white font-semibold truncate">{user.name}</p>
            <Badge className="mt-1 bg-amber-900/50 text-amber-300 border border-amber-700/50 text-[10px]">
              <Shield className="w-3 h-3 mr-1" />
              {getRoleLabel(user.role)}
            </Badge>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4">
          <div className="space-y-1 px-2">
            {mainNavLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                <div
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all cursor-pointer group ${
                    location === link.href
                      ? "bg-primary text-white"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                  title={sidebarCollapsed ? link.label : undefined}
                >
                  <span className={`flex-shrink-0 ${location === link.href ? "text-white" : "text-primary"}`}>
                    {link.icon}
                  </span>
                  {!sidebarCollapsed && (
                    <span className="text-sm font-medium truncate flex-1">{link.label}</span>
                  )}
                  {link.badge !== undefined && (
                    <Badge className="bg-green-600 text-white text-xs px-1.5 py-0.5 min-w-[20px] text-center">
                      {link.badge}
                    </Badge>
                  )}
                </div>
              </Link>
            ))}
          </div>

          {adminLinks.length > 0 && (
            <>
              <div className={`my-4 mx-4 border-t border-amber-900/30 ${sidebarCollapsed ? "mx-2" : ""}`} />
              <div className="space-y-1 px-2">
                {!sidebarCollapsed && (
                  <p className="px-3 text-[10px] text-amber-500 uppercase tracking-wider font-bold mb-2">Admin</p>
                )}
                {adminLinks.map((link) => (
                  <Link key={link.href} href={link.href}>
                    <div
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all cursor-pointer ${
                        location === link.href
                          ? "bg-amber-900/50 text-amber-200"
                          : "text-gray-500 hover:text-amber-300 hover:bg-amber-900/20"
                      }`}
                      title={sidebarCollapsed ? link.label : undefined}
                    >
                      <span className="flex-shrink-0">{link.icon}</span>
                      {!sidebarCollapsed && (
                        <span className="text-sm font-medium truncate">{link.label}</span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-amber-900/30">
          <Button
            variant="ghost"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className={`w-full justify-start text-gray-400 hover:text-white hover:bg-red-900/20 ${
              sidebarCollapsed ? "px-3" : ""
            }`}
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {!sidebarCollapsed && <span className="ml-3">{isLoggingOut ? "..." : "Sign Out"}</span>}
          </Button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-[#1a1410] border-b border-amber-900/30 z-50 flex items-center justify-between px-4">
        <Link href="/">
          <div className="flex items-center gap-2 cursor-pointer">
            <div className="p-2 bg-primary/20 rounded-full border border-primary/50">
              <Flame className="w-5 h-5 text-primary" />
            </div>
            <span className="text-lg font-display font-bold tracking-widest text-white uppercase">FCF</span>
          </div>
        </Link>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 text-white"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/80" onClick={() => setMobileMenuOpen(false)}>
          <div
            className="absolute top-16 left-0 right-0 bottom-0 bg-[#1a1410] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {user && (
              <div className="p-4 border-b border-amber-900/30">
                <p className="text-white font-semibold">{user.name}</p>
                <Badge className="mt-1 bg-amber-900/50 text-amber-300 border border-amber-700/50 text-[10px]">
                  <Shield className="w-3 h-3 mr-1" />
                  {getRoleLabel(user.role)}
                </Badge>
              </div>
            )}
            <nav className="p-4 space-y-2">
              {mainNavLinks.map((link) => (
                <Link key={link.href} href={link.href}>
                  <div
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg ${
                      location === link.href ? "bg-primary text-white" : "text-gray-400"
                    }`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {link.icon}
                    <span>{link.label}</span>
                  </div>
                </Link>
              ))}
              {adminLinks.length > 0 && (
                <>
                  <div className="my-4 border-t border-amber-900/30" />
                  {adminLinks.map((link) => (
                    <Link key={link.href} href={link.href}>
                      <div
                        className={`flex items-center gap-3 px-4 py-3 rounded-lg ${
                          location === link.href ? "bg-amber-900/50 text-amber-200" : "text-gray-500"
                        }`}
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        {link.icon}
                        <span>{link.label}</span>
                      </div>
                    </Link>
                  ))}
                </>
              )}
              <div className="pt-4">
                <Button
                  variant="ghost"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="w-full justify-start text-red-400 hover:text-white hover:bg-red-900/20"
                >
                  <LogOut className="w-5 h-5 mr-3" />
                  {isLoggingOut ? "Signing out..." : "Sign Out"}
                </Button>
              </div>
            </nav>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main
        className={`flex-1 min-h-screen transition-all duration-300 ${
          sidebarCollapsed ? "md:ml-20" : "md:ml-64"
        } mt-16 md:mt-0`}
      >
        {children}
      </main>
      <MapGuide />
    </div>
  );
}
