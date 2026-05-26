import { ReactNode, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { useTheme } from "@/hooks/useTheme";
import { 
  Home, User, Bell, MessageSquare, FileText, Cloud,
  LogOut, Menu, X, ShoppingCart, Sun, Moon, Languages, BarChart3, Leaf
} from "lucide-react";

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const location = useLocation();
  const { signOut, user } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
  };

  const navigation = [
    { name: t("nav.dashboard"), href: "/dashboard", icon: Home },
    { name: "Recommendation", href: "/recommendation", icon: Leaf },
    { name: t("nav.queries"), href: "/queries", icon: MessageSquare },
    { name: t("nav.schemes"), href: "/schemes", icon: FileText },
    { name: t("nav.alerts"), href: "/alerts", icon: Bell },
    { name: t("nav.weather"), href: "/weather", icon: Cloud },
    { name: t("nav.market"), href: "/market", icon: ShoppingCart },
    // { name: t("nav.analytics"), href: "/analytics", icon: BarChart3 },
    { name: t("nav.profile"), href: "/profile", icon: User },
  ];

  return (
    <div className="min-h-screen bg-gradient-earth">
      {/* Mobile Navigation Header */}
      <header className="lg:hidden bg-card border-b border-border sticky top-0 z-50">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-2">
            <Link to="/">
              <img src="/favicon.png" alt="" />
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={toggleTheme}>
              {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setLanguage(language === "en" ? "hi" : "en")}
            >
              <Languages className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-in Drawer */}
      {mobileMenuOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 bg-black/50 z-40 transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="lg:hidden fixed top-0 right-0 w-72 h-full bg-card border-l border-border z-50 shadow-lg animate-in slide-in-from-right duration-300 overflow-y-auto">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h2 className="font-semibold text-foreground">{t("nav.dashboard")}</h2>
              <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>
            <nav className="p-4 space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center space-x-3 px-3 py-3 rounded-lg transition-colors ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>
            {user && (
              <div className="p-4 border-t border-border space-y-2">
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                <Button variant="outline" className="w-full" onClick={handleSignOut}>
                  <LogOut className="h-4 w-4 mr-2" />
                  {t("nav.logout")}
                </Button>
              </div>
            )}
          </div>
        </>
      )}

      <div className="lg:flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 bg-card border-r border-border h-screen sticky top-0">
          <div className="p-6">
            <div className="m-0">
              <Link to="/">
                <img src="/text logo.png" alt=""  className=""/>
              </Link>
            </div>

              <div className="flex items-centergap-2 mb-6">
              <Button variant="ghost" size="icon" onClick={toggleTheme} className="h-8 w-8">
                {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLanguage(language === "en" ? "hi" : "en")}
                className="h-8 text-xs"
              >
                <Languages className="h-4 w-4 mr-1" />
                {language === "en" ? "हिंदी" : "English"}
              </Button>
            </div>
            <nav className="space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                      isActive 
                        ? "bg-primary text-primary-foreground" 
                        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="absolute bottom-6 left-6 right-6">
            {user && (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                <Button variant="outline" className="w-full" onClick={handleSignOut}>
                  <LogOut className="h-4 w-4 mr-2" />
                  {t("nav.logout")}
                </Button>
              </div>
            )}
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 lg:p-6 sm:pb-20">
          {children}
        </main>
      </div>

     
    </div>
  );
};

export default Layout;
