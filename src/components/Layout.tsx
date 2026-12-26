import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AlertTriangle, Info, Leaf, LogIn, LogOut, Menu, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AuthModal } from './AuthModal';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    lang,
    setLang,
    t,
    appMode,
    isSupabaseConfigured,
    isAuthenticated,
    user,
    openAuthModal,
    signOut,
    dataError,
    syncWarning,
    clearSyncWarning,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { to: '/', label: t.navHome, match: (p: string) => p === '/' },
    { to: '/dashboard', label: t.navDashboard, match: (p: string) => p.startsWith('/dashboard') },
    { to: '/reports', label: t.navReports, match: (p: string) => p.startsWith('/reports') },
    { to: '/profile', label: t.navProfile, match: (p: string) => p.startsWith('/profile') },
    { to: '/#help-section', label: t.navHelp, match: () => false },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Top Navigation Bar matching Stitch design */}
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant sticky top-0 z-30">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-light-primary text-light-on-primary shrink-0">
              <Leaf className="w-6 h-6" aria-hidden="true" />
            </span>
            <span className="font-headline text-title-lg text-light-primary tracking-tight">
              {t.brand}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
            {navItems.map((item) => {
              const active = item.match(location.pathname);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={`font-label text-label-lg pb-1 transition-colors duration-150 ${
                    active
                      ? 'text-light-primary border-b-2 border-light-primary'
                      : 'text-light-on-surface-variant hover:text-light-primary border-b-2 border-transparent'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            {isSupabaseConfigured && (
              isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    void signOut();
                  }}
                  className="mt-1 inline-flex items-center gap-2 font-label text-label-md py-2.5 px-3 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low text-left"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {lang === 'hi' ? 'लॉगआउट' : 'Sign Out'}
                    {user?.email ? ` (${user.email})` : ''}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openAuthModal();
                  }}
                  className="mt-1 inline-flex items-center gap-2 font-label text-label-md py-2.5 px-3 rounded border border-light-primary text-light-primary hover:bg-light-secondary-container text-left"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'लॉगिन / खाता बनाएं' : 'Sign In / Sign Up'}</span>
                </button>
              )
            )}
          </nav>

          {/* Account + Language Toggle + Mobile Menu */}
          <div className="flex items-center gap-2">
            {isSupabaseConfigured && (
              isAuthenticated ? (
                <div className="hidden sm:inline-flex items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface max-w-[160px] truncate"
                    title={user?.email ?? ''}
                  >
                    <User className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                    <span className="truncate">{user?.email ?? (lang === 'hi' ? 'खाता' : 'Account')}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => void signOut()}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-primary hover:border-light-primary font-label text-label-sm transition-colors"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    <span>{lang === 'hi' ? 'लॉगआउट' : 'Sign Out'}</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={openAuthModal}
                  className="hidden sm:inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded border border-light-primary bg-light-surface-container-lowest text-light-primary hover:bg-light-secondary-container font-label text-label-sm transition-colors"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'लॉगिन' : 'Sign In'}</span>
                </button>
              )
            )}

            <div
              role="group"
              aria-label="Language selector"
              className="inline-flex items-center bg-light-surface-container-low border border-light-outline-variant rounded p-1"
            >
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`min-h-[36px] px-2.5 rounded-sm font-label text-label-md transition-colors duration-150 ${
                  lang === 'hi'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-primary'
                }`}
              >
                हिंदी
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`min-h-[36px] px-2.5 rounded-sm font-label text-label-md transition-colors duration-150 ${
                  lang === 'en'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-primary'
                }`}
              >
                English
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="md:hidden inline-flex items-center justify-center w-[44px] h-[44px] bg-light-surface-container-lowest border border-light-outline-variant rounded text-light-on-surface"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile"
            className="md:hidden border-t border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 flex flex-col gap-1.5"
          >
            {navItems.map((item) => {
              const active = item.match(location.pathname);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? 'page' : undefined}
                  className={`font-label text-label-lg py-2.5 px-3 rounded ${
                    active
                      ? 'text-light-primary bg-light-secondary-container'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            {isSupabaseConfigured && (
              isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    void signOut();
                  }}
                  className="mt-1 inline-flex items-center gap-2 font-label text-label-md py-2.5 px-3 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low text-left"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {lang === 'hi' ? 'लॉगआउट' : 'Sign Out'}
                    {user?.email ? ` (${user.email})` : ''}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openAuthModal();
                  }}
                  className="mt-1 inline-flex items-center gap-2 font-label text-label-md py-2.5 px-3 rounded border border-light-primary text-light-primary hover:bg-light-secondary-container text-left"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'लॉगिन / खाता बनाएं' : 'Sign In / Sign Up'}</span>
                </button>
              )
            )}
          </nav>
        )}
      </header>

      {/* Honest Mode Notice Strip */}
      {appMode !== 'live' && (
        <div
          role="note"
          className="bg-light-surface-container-low border-b border-light-outline-variant"
        >
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-2 flex items-start sm:items-center gap-2 text-light-on-surface-variant text-body-sm">
            <Info className="w-4 h-4 text-light-primary shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
            <span>{appMode === 'authenticated_db_only' ? t.dbOnlyBanner : t.demoBanner}</span>
          </div>
        </div>
      )}

      {dataError && (
        <div role="alert" className="bg-light-error-container border-b border-light-error/30">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-2 flex items-start sm:items-center gap-2 text-light-on-error-container text-body-sm">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
            <span>{dataError}</span>
          </div>
        </div>
      )}

      {syncWarning && (
        <div role="status" className="bg-warning-container border-b border-warning/30">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-2 flex items-start sm:items-center justify-between gap-2 text-on-warning-container text-body-sm">
            <span className="flex items-start sm:items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              <span>{syncWarning}</span>
            </span>
            <button
              type="button"
              onClick={clearSyncWarning}
              className="font-label text-label-sm underline shrink-0"
            >
              {lang === 'hi' ? 'बंद करें' : 'Dismiss'}
            </button>
          </div>
        </div>
      )}

      <AuthModal />

      {/* Main Content */}
      <main className="flex-1 flex flex-col">{children}</main>

      {/* Clean Footer matching Stitch design */}
      <footer className="bg-light-surface-container-lowest border-t border-light-outline-variant">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-title text-title-md text-light-primary">{t.brand}</span>
            <p className="font-body text-body-sm text-light-on-surface-variant">{t.footerNote}</p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/" className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary">
              {t.navHome}
            </Link>
            <Link
              to="/dashboard"
              className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary"
            >
              {t.navDashboard}
            </Link>
            <Link
              to="/reports"
              className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary"
            >
              {t.navReports}
            </Link>
            <Link
              to="/profile"
              className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary"
            >
              {t.navProfile}
            </Link>
            <Link
              to="/#help-section"
              className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary"
            >
              {t.navHelp}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
