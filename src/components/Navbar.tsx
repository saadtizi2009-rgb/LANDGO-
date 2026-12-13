import { useState } from 'react';
import { Menu, X, User, ShieldCheck } from 'lucide-react';
import type { AppLanguage, AppRoute, UserProfile } from '../types';
import { getCopy } from '../i18n/translations';

interface NavbarProps {
  lang: AppLanguage;
  onToggleLang: (next: AppLanguage) => void;
  route: AppRoute;
  onNavigate: (next: AppRoute) => void;
  user: UserProfile | null;
}

export function Navbar({ lang, onToggleLang, route, onNavigate, user }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = getCopy(lang);

  const navItems: { id: AppRoute; label: string }[] = [
    { id: 'generator', label: t.nav.generator },
    { id: 'website-builder', label: t.nav.websiteBuilder },
    { id: 'gallery', label: t.nav.gallery },
    { id: 'blog', label: t.nav.blog },
    { id: 'dashboard', label: t.nav.dashboard },
  ];

  const handleNav = (target: AppRoute) => {
    setMobileOpen(false);
    onNavigate(target);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Clean single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-violet-600 rounded"
        >
          <span className="bg-gradient-to-r from-violet-700 to-blue-600 bg-clip-text text-transparent">
            LANDGO
          </span>
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
          {navItems.map((item) => {
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer border-b-2 ${
                  active
                    ? 'border-violet-600 text-violet-700 font-semibold'
                    : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language Switcher + Account + Primary Action */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <div
            className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              onClick={() => onToggleLang('ar')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'ar'
                  ? 'bg-white text-violet-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              AR
            </button>
            <button
              type="button"
              onClick={() => onToggleLang('fr')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'fr'
                  ? 'bg-white text-violet-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              FR
            </button>
          </div>

          {user ? (
            <div className="flex items-center gap-2">
              {user.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => handleNav('admin')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-violet-600" />
                  {t.nav.admin}
                </button>
              )}
              <button
                type="button"
                onClick={() => handleNav('dashboard')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <User className="h-3.5 w-3.5" />
                {t.nav.dashboard}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleNav('auth')}
                className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.nav.login}
              </button>
              <button
                type="button"
                onClick={() => handleNav('generator')}
                className="rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.nav.createNow}
              </button>
            </div>
          )}
        </div>

        {/* Mobile Menu Trigger + Language toggle */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleLang(lang === 'ar' ? 'fr' : 'ar')}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-violet-700 cursor-pointer"
          >
            {lang === 'ar' ? 'FR' : 'AR'}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`rounded-lg px-3 py-2.5 text-sm font-medium text-start transition-colors cursor-pointer ${
                  route === item.id ? 'bg-violet-50 text-violet-700 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="my-2 h-px bg-slate-200" />
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => handleNav('dashboard')}
                  className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white text-center cursor-pointer"
                >
                  {t.nav.dashboard}
                </button>
                {user.role === 'admin' && (
                  <button
                    type="button"
                    onClick={() => handleNav('admin')}
                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 text-center cursor-pointer mt-1"
                  >
                    {t.nav.admin}
                  </button>
                )}
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleNav('auth')}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 cursor-pointer"
                >
                  {t.nav.login}
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('generator')}
                  className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
                >
                  {t.nav.createNow}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
