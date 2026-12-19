import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Vote, Shield, Home, Settings, LogOut, Menu, X, 
  User, ChevronDown, Link2, BarChart3
} from 'lucide-react';
import ChatWidget from '@/components/assistant/ChatWidget';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Layout({ children }) {
  const [user, setUser] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const loadUser = async () => {
      const isAuth = await base44.auth.isAuthenticated();
      if (isAuth) {
        const me = await base44.auth.me();
        setUser(me);
      }
    };
    loadUser();
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  const navigation = [
    { name: 'Home', href: createPageUrl('Home'), icon: Home },
    { name: 'Elections', href: createPageUrl('Elections'), icon: Vote },
    { name: 'Verify Vote', href: createPageUrl('VerifyVote'), icon: Link2 },
  ];

  const adminNav = [
    { name: 'Manage Elections', href: createPageUrl('AdminElections'), icon: Settings },
    { name: 'Analytics Dashboard', href: createPageUrl('AdminAnalytics'), icon: BarChart3 },
  ];

  const isActive = (href) => location.pathname === new URL(href, window.location.origin).pathname;

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to={createPageUrl('Home')} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white hidden sm:block">SecureVote</span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-1">
              {navigation.map((item) => (
                <Link key={item.name} to={item.href}>
                  <Button
                    variant="ghost"
                    className={`${
                      isActive(item.href)
                        ? 'text-white bg-slate-800'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                    }`}
                  >
                    <item.icon className="w-4 h-4 mr-2" />
                    {item.name}
                  </Button>
                </Link>
              ))}
            </div>

            {/* Right side */}
            <div className="flex items-center gap-3">
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="text-slate-300 hover:text-white hover:bg-slate-800">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center mr-2">
                        <span className="text-sm font-medium text-white">
                          {user.full_name?.[0] || user.email?.[0]?.toUpperCase()}
                        </span>
                      </div>
                      <span className="hidden sm:block">{user.full_name || user.email}</span>
                      <ChevronDown className="w-4 h-4 ml-2" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 bg-slate-900 border-slate-700">
                    <div className="px-3 py-2 border-b border-slate-700">
                      <p className="text-sm font-medium text-white">{user.full_name}</p>
                      <p className="text-xs text-slate-400">{user.email}</p>
                    </div>
                    {user.role === 'admin' && (
                      <>
                        {adminNav.map((item) => (
                          <Link key={item.name} to={item.href}>
                            <DropdownMenuItem className="text-slate-300 hover:text-white focus:bg-slate-800 cursor-pointer">
                              <item.icon className="w-4 h-4 mr-2" />
                              {item.name}
                            </DropdownMenuItem>
                          </Link>
                        ))}
                        <DropdownMenuSeparator className="bg-slate-700" />
                      </>
                    )}
                    <DropdownMenuItem
                      onClick={() => base44.auth.logout()}
                      className="text-red-400 hover:text-red-300 focus:bg-slate-800 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button
                  onClick={() => base44.auth.redirectToLogin()}
                  className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white"
                >
                  <Shield className="w-4 h-4 mr-2" />
                  Sign In
                </Button>
              )}

              {/* Mobile menu button */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden text-slate-400 hover:text-white"
              >
                {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-slate-800 bg-slate-950"
            >
              <div className="px-4 py-4 space-y-1">
                {navigation.map((item) => (
                  <Link key={item.name} to={item.href}>
                    <Button
                      variant="ghost"
                      className={`w-full justify-start ${
                        isActive(item.href)
                          ? 'text-white bg-slate-800'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                      }`}
                    >
                      <item.icon className="w-4 h-4 mr-2" />
                      {item.name}
                    </Button>
                  </Link>
                ))}
                {user?.role === 'admin' && (
                  <>
                    <div className="pt-2 pb-1 px-3">
                      <p className="text-xs font-medium text-slate-500 uppercase">Admin</p>
                    </div>
                    {adminNav.map((item) => (
                      <Link key={item.name} to={item.href}>
                        <Button
                          variant="ghost"
                          className="w-full justify-start text-slate-400 hover:text-white hover:bg-slate-800/50"
                        >
                          <item.icon className="w-4 h-4 mr-2" />
                          {item.name}
                        </Button>
                      </Link>
                    ))}
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Main content */}
      <main className="pt-16">
        {children}
      </main>

      {/* AI Assistant */}
      <ChatWidget />

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950/50 mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <span className="text-slate-400 text-sm">SecureVote • Supabase-Backed Voting</span>
            </div>
            <div className="flex items-center gap-4 text-sm text-slate-500">
              <span>Authenticated Access</span>
              <span>•</span>
              <span>Verified Vote Receipts</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}