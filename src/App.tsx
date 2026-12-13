/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useState, useEffect, useCallback } from 'react';
import type {
  AppLanguage,
  AppRoute,
  BlogPost,
  GeneratedPageRecord,
  PublicConfig,
  UserProfile,
} from './types';
import { authFetch, fetchPublicConfig, getSupabaseClient } from './lib/supabaseClient';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { GeneratorPage } from './pages/GeneratorPage';
import { WebsiteBuilderPage } from './pages/WebsiteBuilderPage';
import { GalleryPage } from './pages/GalleryPage';
import { BlogPage } from './pages/BlogPage';
import { EducationalPage } from './pages/EducationalPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { AdminPage } from './pages/AdminPage';

const PATH_TO_ROUTE: Record<string, AppRoute> = {
  '/': 'home',
  '/generator': 'generator',
  '/website-builder': 'website-builder',
  '/gallery': 'gallery',
  '/blog': 'blog',
  '/how-it-works': 'how-it-works',
  '/guide': 'guide',
  '/faq': 'faq',
  '/about': 'about',
  '/contact': 'contact',
  '/privacy': 'privacy',
  '/terms': 'terms',
  '/cookies': 'cookies',
  '/auth': 'auth',
  '/dashboard': 'dashboard',
  '/admin': 'admin',
};

function parseLocation(): { route: AppRoute; slug: string | null; recovery: boolean } {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(window.location.search);
  const recovery = params.get('recovery') === 'true' || window.location.hash.includes('type=recovery');

  if (recovery) {
    return { route: 'auth', slug: null, recovery: true };
  }
  if (path.startsWith('/blog/')) {
    return { route: 'article', slug: decodeURIComponent(path.slice('/blog/'.length)), recovery: false };
  }
  return { route: PATH_TO_ROUTE[path] || 'home', slug: null, recovery: false };
}

export default function App() {
  const [lang, setLang] = useState<AppLanguage>(() => {
    try {
      const saved = window.localStorage.getItem('landgo_lang');
      return saved === 'fr' ? 'fr' : 'ar';
    } catch {
      return 'ar';
    }
  });

  const initialLoc = parseLocation();
  const [route, setRoute] = useState<AppRoute>(initialLoc.route);
  const [articleSlug, setArticleSlug] = useState<string | null>(initialLoc.slug);
  const [recoveryMode, setRecoveryMode] = useState<boolean>(initialLoc.recovery);

  const [publicConfig, setPublicConfig] = useState<PublicConfig | null>(null);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [editingPage, setEditingPage] = useState<GeneratedPageRecord | null>(null);

  // Sync HTML dir & lang
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      window.localStorage.setItem('landgo_lang', lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  const loadPublicData = useCallback(async () => {
    const [cfg, blogRes] = await Promise.all([
      fetchPublicConfig(),
      fetch('/api/blog').then((r) => (r.ok ? r.json() : { posts: [] })).catch(() => ({ posts: [] })),
    ]);
    setPublicConfig(cfg);
    setPosts(blogRes.posts || []);
  }, []);

  const syncUserProfile = useCallback(async () => {
    try {
      const supabase = await getSupabaseClient();
      if (!supabase) {
        setUser(null);
        return;
      }
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        setUser(null);
        return;
      }
      const res = await authFetch('/api/me');
      if (res.ok) {
        const json = await res.json();
        setUser(json.user || null);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    loadPublicData();

    let unsubscribe: (() => void) | undefined;
    (async () => {
      const supabase = await getSupabaseClient();
      if (supabase) {
        const { data } = supabase.auth.onAuthStateChange((event) => {
          if (event === 'PASSWORD_RECOVERY') {
            setRecoveryMode(true);
            setRoute('auth');
          }
          syncUserProfile();
        });
        unsubscribe = () => data.subscription.unsubscribe();
      }
      await syncUserProfile();
    })();

    const onPopState = () => {
      const loc = parseLocation();
      setRoute(loc.route);
      setArticleSlug(loc.slug);
      setRecoveryMode(loc.recovery);
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      unsubscribe?.();
    };
  }, [loadPublicData, syncUserProfile]);

  const navigate = (next: AppRoute, slug?: string) => {
    setRoute(next);
    setArticleSlug(slug || null);
    if (next !== 'auth') setRecoveryMode(false);

    const url =
      next === 'home'
        ? '/'
        : next === 'article' && slug
          ? `/blog/${encodeURIComponent(slug)}`
          : `/${next}`;
    window.history.pushState({}, '', url);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    const supabase = await getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    navigate('home');
  };

  const handleEditPageInBuilder = (page: GeneratedPageRecord) => {
    setEditingPage(page);
    navigate('website-builder');
  };

  const isEducational =
    route === 'how-it-works' ||
    route === 'guide' ||
    route === 'faq' ||
    route === 'about' ||
    route === 'contact' ||
    route === 'privacy' ||
    route === 'terms' ||
    route === 'cookies';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar
        lang={lang}
        onToggleLang={setLang}
        route={route}
        onNavigate={(next) => navigate(next)}
        user={user}
      />

      <main className="flex-1">
        {route === 'home' && (
          <HomePage
            lang={lang}
            onNavigate={navigate}
            posts={posts}
            settings={publicConfig?.settings || null}
          />
        )}

        {route === 'generator' && (
          <GeneratorPage lang={lang} user={user} onNavigate={(next) => navigate(next)} />
        )}

        {route === 'website-builder' && (
          <WebsiteBuilderPage
            lang={lang}
            user={user}
            onNavigate={(next) => navigate(next)}
            initialEditPage={editingPage}
            onClearInitialEdit={() => setEditingPage(null)}
          />
        )}

        {route === 'gallery' && <GalleryPage lang={lang} onNavigate={(next) => navigate(next)} />}

        {(route === 'blog' || route === 'article') && (
          <BlogPage
            lang={lang}
            posts={posts}
            activeSlug={articleSlug}
            onNavigate={navigate}
            settings={publicConfig?.settings || null}
          />
        )}

        {isEducational && (
          <EducationalPage
            lang={lang}
            page={route}
            settings={publicConfig?.settings || null}
          />
        )}

        {route === 'auth' && (
          <AuthPage
            lang={lang}
            supabaseConfigured={Boolean(publicConfig?.supabaseConfigured)}
            recoveryMode={recoveryMode}
            onSuccess={syncUserProfile}
            onNavigate={(next) => navigate(next)}
          />
        )}

        {route === 'dashboard' && (
          <DashboardPage
            lang={lang}
            user={user}
            onNavigate={(next) => navigate(next)}
            onEditPageInBuilder={handleEditPageInBuilder}
            onProfileUpdated={syncUserProfile}
            onLogout={handleLogout}
          />
        )}

        {route === 'admin' && (
          <AdminPage
            lang={lang}
            user={user}
            settings={publicConfig?.settings || null}
            onRefreshPublicData={loadPublicData}
            onNavigate={(next) => navigate(next)}
          />
        )}
      </main>

      <Footer lang={lang} onNavigate={(next) => navigate(next)} />
    </div>
  );
}
