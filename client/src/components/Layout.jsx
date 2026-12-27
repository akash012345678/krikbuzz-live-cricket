import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const SunIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </svg>
);

const MoonIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
  </svg>
);

const Layout = ({ children }) => {
  const { isAuthenticated, user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <header className="bg-[var(--bg-navbar)] border-b border-[var(--border-color)] sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 group shrink-0"
          >
            <span className="w-9 h-9 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-text)] flex items-center justify-center shadow-sm transition-transform duration-200 group-hover:scale-105">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="8" />
                <path d="M8.5 5.5c2.2 3.2 2.2 9.8 0 13" />
                <path d="M15.5 5.5c-2.2 3.2-2.2 9.8 0 13" />
              </svg>
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                Krikbuzz
              </span>
              <span className="font-display text-sm sm:text-base font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                Live
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-4 text-sm">
            <Link
              to="/"
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                isActive('/')
                  ? 'kb-badge-accent font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Match Centre
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-secondary)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer"
            >
              {isDark ? <SunIcon /> : <MoonIcon />}
            </button>

            {isAuthenticated ? (
              <div className="flex items-center gap-3 pl-3 border-l border-[var(--border-color)]">
                <div className="flex items-center gap-2">
                  <span className="text-[var(--text-primary)] font-medium">{user?.name}</span>
                  <span className="px-2 py-0.5 text-[11px] uppercase tracking-wider rounded-md kb-badge-accent font-semibold">
                    {user?.role}
                  </span>
                </div>
                <button
                  onClick={logout}
                  className="px-3.5 py-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-secondary)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] text-xs uppercase tracking-wider font-semibold transition-colors cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5 pl-3 border-l border-[var(--border-color)]">
                <Link
                  to="/login"
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                    isActive('/login')
                      ? 'text-[var(--accent-primary)] font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-1.5 rounded-lg kb-btn-primary text-xs uppercase tracking-wider font-bold"
                >
                  Join
                </Link>
              </div>
            )}
          </nav>

          {/* Mobile Controls */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-secondary)] text-[var(--text-primary)] cursor-pointer"
            >
              {isDark ? <SunIcon /> : <MoonIcon />}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="p-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-secondary)] text-[var(--text-primary)] cursor-pointer"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {mobileMenuOpen ? (
                  <path d="M18 6 6 18M6 6l12 12" />
                ) : (
                  <path d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[var(--border-color)] bg-[var(--bg-navbar)] px-4 py-4 space-y-3">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-lg text-sm font-medium ${
                isActive('/')
                  ? 'kb-badge-accent font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Match Centre
            </Link>
            {isAuthenticated ? (
              <div className="pt-2 border-t border-[var(--border-color)] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-[var(--text-primary)]">{user?.name}</span>
                  <span className="px-2 py-0.5 text-[11px] uppercase tracking-wider rounded-md kb-badge-accent font-semibold">
                    {user?.role}
                  </span>
                </div>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="px-3.5 py-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-secondary)] text-[var(--text-primary)] text-xs uppercase tracking-wider font-semibold cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="pt-2 border-t border-[var(--border-color)] flex items-center gap-2.5">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center px-3 py-2 rounded-lg border border-[var(--border-color)] text-sm font-medium text-[var(--text-primary)]"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center px-3 py-2 rounded-lg kb-btn-primary text-xs uppercase tracking-wider font-bold"
                >
                  Join
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-9">
        {children}
      </main>

      <footer className="border-t border-[var(--border-color)] bg-[var(--bg-secondary)] py-5 text-center text-xs tracking-wide text-[var(--text-secondary)]">
        <span className="font-display font-bold text-sm text-[var(--text-primary)] mr-1.5">
          Krikbuzz <span className="text-[var(--accent-primary)]">Live</span>
        </span>
        &bull; &copy; 2026 Live Cricket Analytics
      </footer>
    </div>
  );
};

export default Layout;
