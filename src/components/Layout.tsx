import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/Button';
import { Car, User, LogOut, Settings, CalendarPlus, LayoutDashboard } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BubbleLoader, MouseBubbleTrail } from './ui/BubbleFX';
import { useState } from 'react';

export default function Layout() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-slate-900 overflow-x-hidden relative selection:bg-teal-300/30">
      
      {/* Cool Initial Loader */}
      {!initialLoadComplete && (
        <BubbleLoader onComplete={() => setInitialLoadComplete(true)} />
      )}
      
      {/* Cursor tracking bubble FX on desktop */}
      <div className="hidden md:block">
        <MouseBubbleTrail />
      </div>

      {/* Liquid Mesh Background (iOS 26 Style) */}
      <div className="fixed inset-0 z-[-1] overflow-hidden bg-[#E2F1F8]">
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            x: [0, 100, 0],
            y: [0, -50, 0],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-[20%] -left-[10%] w-[70vw] h-[70vw] rounded-full bg-gradient-to-tr from-cyan-300 via-teal-200 to-emerald-100 blur-[120px] opacity-70 mix-blend-multiply" 
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.3, 1],
            x: [0, -150, 0],
            y: [0, 100, 0],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute -bottom-[20%] -right-[10%] w-[60vw] h-[60vw] rounded-full bg-gradient-to-tr from-blue-300 via-indigo-200 to-teal-100 blur-[100px] opacity-60 mix-blend-multiply" 
        />
        <div className="absolute inset-0 bg-white/40 backdrop-blur-[100px]"></div>
      </div>

      <header className="fixed top-4 left-0 w-full z-50 px-4 transition-all duration-300">
        <div className="container mx-auto max-w-5xl h-16 flex items-center justify-between px-6 bg-white/40 backdrop-blur-3xl border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-full transition-all">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl tracking-tight text-teal-800">
            <Car className="h-6 w-6" strokeWidth={1.5} />
            <span className="font-serif italic font-semibold">V12Clean</span>
          </Link>
          
          <nav className="flex items-center gap-1 md:gap-3">
            {user ? (
              <>
                <span className="text-sm text-slate-600 hidden md:inline-block mr-2 border-r border-slate-300/50 pr-4 font-medium">
                  Hello, {profile?.name?.split(' ')[0] || user.email?.split('@')[0]}
                </span>
                {(profile?.isAdmin || user.email === 'pushkarkadu03@gmail.com') && (
                  <Button variant="ghost" size="sm" onClick={() => navigate('/admin')} className="hidden md:inline-flex text-teal-800">
                    <div className="flex items-center gap-1.5">
                      <Settings className="h-4 w-4" />
                      <span>Admin</span>
                    </div>
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')} className="hidden md:inline-flex text-teal-800">
                  <div className="flex items-center gap-1.5">
                    <User className="h-4 w-4" />
                    <span>Dashboard</span>
                  </div>
                </Button>
                <Button variant="outline" size="sm" onClick={handleSignOut} className="ml-2 md:ml-0 rounded-full border-white/60 bg-white/40 backdrop-blur-md">
                  <LogOut className="h-4 w-4 md:mr-2 text-slate-700" />
                  <span className="hidden md:inline text-slate-700">Logout</span>
                </Button>
              </>
            ) : (
              <Button onClick={() => navigate('/login')}>
                Sign In
              </Button>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1 pt-28 pb-20 md:pb-12 flex flex-col relative z-10 w-full overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, scale: 0.96, filter: 'blur(10px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.98, filter: 'blur(5px)' }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 flex flex-col"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile Bottom Navigation - Glassmorphic */}
      {user && (
        <nav className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-sm border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.1)] bg-white/40 backdrop-blur-3xl z-50 flex justify-around items-center px-2 py-2 rounded-full">
          <button onClick={() => navigate('/')} className={`flex flex-col items-center p-3 rounded-full transition-all duration-300 ${location.pathname === '/' ? 'text-teal-800 bg-white/60 shadow-sm shadow-white/50' : 'text-slate-500 hover:bg-white/30'}`}>
            <Car className="h-5 w-5" strokeWidth={location.pathname === '/' ? 2 : 1.5} />
          </button>
          <button onClick={() => navigate('/booking')} className={`flex flex-col items-center p-3 rounded-full transition-all duration-300 ${location.pathname.includes('/booking') ? 'text-teal-800 bg-white/60 shadow-sm shadow-white/50' : 'text-slate-500 hover:bg-white/30'}`}>
            <CalendarPlus className="h-5 w-5" strokeWidth={location.pathname.includes('/booking') ? 2 : 1.5} />
          </button>
          <button onClick={() => navigate('/dashboard')} className={`flex flex-col items-center p-3 rounded-full transition-all duration-300 ${location.pathname.includes('/dashboard') ? 'text-teal-800 bg-white/60 shadow-sm shadow-white/50' : 'text-slate-500 hover:bg-white/30'}`}>
            <LayoutDashboard className="h-5 w-5" strokeWidth={location.pathname.includes('/dashboard') ? 2 : 1.5} />
          </button>
          {(profile?.isAdmin || user.email === 'pushkarkadu03@gmail.com') && (
            <button onClick={() => navigate('/admin')} className={`flex flex-col items-center p-3 rounded-full transition-all duration-300 ${location.pathname.includes('/admin') ? 'text-teal-800 bg-white/60 shadow-sm shadow-white/50' : 'text-slate-500 hover:bg-white/30'}`}>
              <Settings className="h-5 w-5" strokeWidth={location.pathname.includes('/admin') ? 2 : 1.5} />
            </button>
          )}
        </nav>
      )}

      <footer className="py-12 hidden md:block relative z-10 border-t border-white/20 bg-white/10 backdrop-blur-md mt-auto">
        <div className="container mx-auto px-4 text-center text-slate-600 text-sm">
          <div className="flex justify-center items-center gap-2 mb-4">
            <Car className="w-5 h-5 opacity-70 text-teal-800" />
            <span className="font-serif italic font-medium tracking-wide text-teal-900">V12Clean</span>
          </div>
          &copy; {new Date().getFullYear()} V12Clean Liquid Detailers. Transparent execution.
        </div>
      </footer>
    </div>
  );
}
