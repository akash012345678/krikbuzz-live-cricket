import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout = ({ children }) => {
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col text-[#30231D]">
      <header className="bg-gradient-to-r from-[#6F4E37] via-[#7D5940] to-[#9B7052] text-[#FFFDF9] border-b border-[#B89A7C]/40 sticky top-0 z-20 shadow-[0_6px_20px_-4px_rgba(48,35,29,0.25)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <span className="w-3 h-3 rounded-sm bg-[#E6E0F0] shadow-[0_0_10px_rgba(230,224,240,0.7)] rotate-45 transition-transform duration-300 group-hover:rotate-90" />
            <span className="font-editorial text-xl sm:text-2xl font-bold tracking-wide text-[#FFFDF9]">
              Krikbuzz <span className="font-normal italic text-[#E6E0F0]">Live</span>
            </span>
          </Link>

          <nav className="flex items-center gap-5 text-sm">
            <Link
              to="/"
              className="text-[#F3EDE5] hover:text-[#FFFDF9] transition-colors tracking-wide font-medium"
            >
              Match Centre
            </Link>
            {isAuthenticated ? (
              <div className="flex items-center gap-3 pl-3 border-l border-[#FFFDF9]/25">
                <div className="hidden sm:flex items-center gap-2">
                  <span className="text-[#FFFDF9] font-medium">{user?.name}</span>
                  <span className="px-2.5 py-0.5 text-[11px] uppercase tracking-wider rounded-md bg-[#E6E0F0] text-[#6F4E37] font-semibold shadow-xs">
                    {user?.role}
                  </span>
                </div>
                <button
                  onClick={logout}
                  className="px-3.5 py-1.5 rounded-lg bg-[#FFFDF9]/10 hover:bg-[#FFFDF9]/20 border border-[#E6E0F0]/40 text-[#FFFDF9] text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3 pl-3 border-l border-[#FFFDF9]/25">
                <Link
                  to="/login"
                  className="text-[#F3EDE5] hover:text-[#FFFDF9] transition-colors font-medium"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-1.5 rounded-lg bg-[#E6E0F0] hover:bg-[#FFFDF9] text-[#6F4E37] text-xs uppercase tracking-wider font-semibold shadow-sm transition-all"
                >
                  Join
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-10">
        {children}
      </main>

      <footer className="border-t border-[#B89A7C]/30 bg-[#F3EDE5]/70 py-6 text-center text-xs tracking-wide text-[#6E625B]">
        <span className="font-editorial italic text-sm text-[#6F4E37] mr-2">Krikbuzz Live</span>
        &bull; &copy; {new Date().getFullYear()} Luxury Sports Broadcasting
      </footer>
    </div>
  );
};

export default Layout;
