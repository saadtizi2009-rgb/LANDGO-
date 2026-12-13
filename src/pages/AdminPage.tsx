import { useState, useEffect, type FormEvent } from 'react';
import {
  Users,
  FileText,
  Settings,
  BarChart3,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
} from 'lucide-react';
import type { AppLanguage, AppRoute, BlogPost, PublicSiteSettings, UserProfile } from '../types';
import { getCopy } from '../i18n/translations';
import { authFetch } from '../lib/supabaseClient';

interface AdminPageProps {
  lang: AppLanguage;
  user: UserProfile | null;
  settings: PublicSiteSettings | null;
  onRefreshPublicData: () => Promise<void>;
  onNavigate: (next: AppRoute) => void;
}

export function AdminPage({
  lang,
  user,
  settings,
  onRefreshPublicData,
  onNavigate,
}: AdminPageProps) {
  const t = getCopy(lang);
  const [activeTab, setActiveTab] = useState<'overview' | 'blog' | 'users' | 'settings'>('overview');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [notice, setNotice] = useState('');

  const [stats, setStats] = useState({ totalUsers: 0, totalDesigns: 0, totalWebsites: 0, totalPosts: 0 });
  const [usersList, setUsersList] = useState<{ id: string; full_name: string; email: string; role: 'user' | 'admin'; created_at: string }[]>([]);
  const [recentDesigns, setRecentDesigns] = useState<{ id: string; product_name: string; category: string; language: string; created_at: string }[]>([]);
  const [postsList, setPostsList] = useState<BlogPost[]>([]);

  // Blog Editor State
  const [blogForm, setBlogForm] = useState({
    id: '',
    title: '',
    title_fr: '',
    slug: '',
    category: 'E-commerce',
    featured_image: '/src/assets/images/blog_ecommerce_hero_1797167121538.jpg',
    excerpt: '',
    excerpt_fr: '',
    content: '',
    content_fr: '',
    seo_title: '',
    meta_description: '',
    language: 'ar' as 'ar' | 'fr',
    status: 'published' as 'draft' | 'published',
  });

  // Settings Form State
  const [cfgForm, setCfgForm] = useState<PublicSiteSettings>({
    adsense_publisher_id: settings?.adsense_publisher_id || '',
    adsense_enabled: settings?.adsense_enabled || false,
    adsense_slots: settings?.adsense_slots || { homepage: '', blog: '', article: '', educational: '' },
    ai_default_language: settings?.ai_default_language || 'ar',
    ai_image_quality: settings?.ai_image_quality || 'high',
  });

  useEffect(() => {
    if (settings) setCfgForm(settings);
  }, [settings]);

  const loadAdminOverview = async () => {
    if (!user || user.role !== 'admin') return;
    setLoading(true);
    try {
      const [ovRes, blRes] = await Promise.all([
        authFetch('/api/admin/overview'),
        authFetch('/api/admin/blog'),
      ]);
      if (ovRes.ok) {
        const ov = await ovRes.json();
        setStats(ov.stats);
        setUsersList(ov.users || []);
        setRecentDesigns(ov.recentDesigns || []);
      }
      if (blRes.ok) {
        const bl = await blRes.json();
        setPostsList(bl.posts || []);
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load admin overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminOverview();
  }, [user?.id, user?.role]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <ShieldAlert className="mx-auto h-10 w-10 text-red-500" />
        <h1 className="font-display text-2xl font-bold text-slate-900">
          {lang === 'ar' ? 'وصول محصور بالمسؤولين فقط' : 'Accès réservé aux administrateurs'}
        </h1>
        <p className="text-sm text-slate-600">
          {lang === 'ar'
            ? 'يتطلب هذا القسم صلاحية admin في جدول profiles داخل Supabase.'
            : 'Cette section nécessite le rôle admin dans la table profiles de Supabase.'}
        </p>
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
        >
          {lang === 'ar' ? 'العودة للرئيسية' : 'Retour à l’accueil'}
        </button>
      </div>
    );
  }

  const handleSaveBlog = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setNotice('');
    try {
      const url = blogForm.id ? `/api/admin/blog/${blogForm.id}` : '/api/admin/blog';
      const method = blogForm.id ? 'PUT' : 'POST';
      const res = await authFetch(url, {
        method,
        body: JSON.stringify(blogForm),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save article.');

      setNotice(lang === 'ar' ? 'تم حفظ المقال بنجاح.' : 'Article enregistré avec succès.');
      setBlogForm({
        id: '',
        title: '',
        title_fr: '',
        slug: '',
        category: 'E-commerce',
        featured_image: '/src/assets/images/blog_ecommerce_hero_1797167121538.jpg',
        excerpt: '',
        excerpt_fr: '',
        content: '',
        content_fr: '',
        seo_title: '',
        meta_description: '',
        language: 'ar',
        status: 'published',
      });
      await loadAdminOverview();
      await onRefreshPublicData();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Save error');
    }
  };

  const handleDeleteBlog = async (id: string) => {
    try {
      const res = await authFetch(`/api/admin/blog/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setPostsList((prev) => prev.filter((p) => p.id !== id));
        await onRefreshPublicData();
      }
    } catch {
      // Ignore
    }
  };

  const handleToggleRole = async (targetUserId: string, nextRole: 'user' | 'admin') => {
    try {
      const res = await authFetch(`/api/admin/users/${targetUserId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role: nextRole }),
      });
      if (res.ok) {
        setUsersList((prev) =>
          prev.map((u) => (u.id === targetUserId ? { ...u, role: nextRole } : u)),
        );
      }
    } catch {
      // Ignore
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setNotice('');
    try {
      const res = await authFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(cfgForm),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save settings.');
      setNotice(lang === 'ar' ? 'تم تحديث إعدادات AdSense والمنصة.' : 'Paramètres mis à jour.');
      await onRefreshPublicData();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Settings error');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {t.admin.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600">{t.admin.subtitle}</p>
      </div>

      {notice && (
        <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{notice}</span>
        </div>
      )}
      {errorMsg && (
        <div className="mt-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1.5 w-fit">
        {[
          { id: 'overview', label: t.admin.tabs.overview, icon: BarChart3 },
          { id: 'blog', label: t.admin.tabs.blog, icon: FileText },
          { id: 'users', label: t.admin.tabs.users, icon: Users },
          { id: 'settings', label: t.admin.tabs.settings, icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
                activeTab === tab.id ? 'bg-white text-violet-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="mt-8 h-64 animate-pulse rounded-2xl border border-slate-200 bg-slate-100" />
      ) : activeTab === 'overview' ? (
        <div className="mt-8 space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: t.admin.stats.users, value: stats.totalUsers },
              { label: t.admin.stats.designs, value: stats.totalDesigns },
              { label: t.admin.stats.websites, value: stats.totalWebsites },
              { label: t.admin.stats.posts, value: stats.totalPosts },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                <p className="mt-2 font-mono-tabular text-3xl font-extrabold text-slate-900">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-slate-900 mb-4">
              {lang === 'ar' ? 'آخر تصاميم 9:16 المولدة' : 'Derniers visuels 9:16 générés'}
            </h2>
            {recentDesigns.length === 0 ? (
              <p className="text-sm text-slate-500">—</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-2 text-start font-medium">Product</th>
                      <th className="py-2 text-start font-medium">Category</th>
                      <th className="py-2 text-start font-medium">Language</th>
                      <th className="py-2 text-end font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentDesigns.map((d) => (
                      <tr key={d.id}>
                        <td className="py-2.5 font-medium text-slate-900">{d.product_name}</td>
                        <td className="py-2.5 text-slate-600">{d.category}</td>
                        <td className="py-2.5 text-slate-600">{d.language}</td>
                        <td className="py-2.5 text-end font-mono-tabular text-xs text-slate-500">
                          {new Date(d.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : activeTab === 'blog' ? (
        <div className="mt-8 grid gap-8 lg:grid-cols-12 items-start">
          <form
            onSubmit={handleSaveBlog}
            className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
              <Plus className="h-4 w-4 text-violet-600" />
              <span>
                {blogForm.id
                  ? lang === 'ar'
                    ? 'تعديل مقال'
                    : 'Modifier l’article'
                  : lang === 'ar'
                    ? 'إضافة مقال جديد'
                    : 'Nouvel article'}
              </span>
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Title (AR)</label>
                <input
                  type="text"
                  required
                  value={blogForm.title}
                  onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Title (FR)</label>
                <input
                  type="text"
                  value={blogForm.title_fr}
                  onChange={(e) => setBlogForm({ ...blogForm, title_fr: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Slug</label>
                <input
                  type="text"
                  required
                  value={blogForm.slug}
                  onChange={(e) => setBlogForm({ ...blogForm, slug: e.target.value })}
                  placeholder="my-seo-article-slug"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={blogForm.category}
                  onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  {[
                    'E-commerce',
                    'Facebook Ads',
                    'Advertising Design',
                    'Landing Page Optimization',
                    'Product Photography',
                    'AI Marketing',
                    'Online Business',
                  ].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">SEO Title</label>
                <input
                  type="text"
                  value={blogForm.seo_title}
                  onChange={(e) => setBlogForm({ ...blogForm, seo_title: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                <select
                  value={blogForm.status}
                  onChange={(e) => setBlogForm({ ...blogForm, status: e.target.value as 'draft' | 'published' })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Meta Description</label>
              <input
                type="text"
                value={blogForm.meta_description}
                onChange={(e) => setBlogForm({ ...blogForm, meta_description: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Content (Arabic Markdown)</label>
              <textarea
                rows={5}
                required
                value={blogForm.content}
                onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Content (French Markdown)</label>
              <textarea
                rows={5}
                value={blogForm.content_fr}
                onChange={(e) => setBlogForm({ ...blogForm, content_fr: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 cursor-pointer"
            >
              {lang === 'ar' ? 'حفظ المقال' : 'Enregistrer l’article'}
            </button>
          </form>

          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900">
              {lang === 'ar' ? 'المقالات في قاعدة البيانات' : 'Articles enregistrés'}
            </h2>
            {postsList.length === 0 ? (
              <p className="text-xs text-slate-500">
                {lang === 'ar' ? 'لا توجد مقالات مخصصة بعد في جدول blog_posts.' : 'Aucun article personnalisé dans blog_posts.'}
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {postsList.map((p) => (
                  <li key={p.id} className="py-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{p.title}</p>
                      <p className="text-xs text-slate-500">{p.category} · {p.status}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setBlogForm({
                            id: p.id,
                            title: p.title,
                            title_fr: p.title_fr || '',
                            slug: p.slug,
                            category: p.category,
                            featured_image: p.featured_image || '',
                            excerpt: p.excerpt || '',
                            excerpt_fr: p.excerpt_fr || '',
                            content: p.content,
                            content_fr: p.content_fr || '',
                            seo_title: p.seo_title || '',
                            meta_description: p.meta_description || '',
                            language: p.language,
                            status: p.status,
                          })
                        }
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-violet-700 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteBlog(p.id)}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : activeTab === 'users' ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-2 text-start font-medium">Name</th>
                <th className="py-2 text-start font-medium">Email</th>
                <th className="py-2 text-start font-medium">Role</th>
                <th className="py-2 text-end font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {usersList.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 font-medium text-slate-900">{u.full_name || '—'}</td>
                  <td className="py-3 text-slate-600 font-mono-tabular text-xs">{u.email}</td>
                  <td className="py-3 text-xs font-semibold text-slate-700">{u.role}</td>
                  <td className="py-3 text-end">
                    <button
                      type="button"
                      onClick={() => handleToggleRole(u.id, u.role === 'admin' ? 'user' : 'admin')}
                      className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-violet-700 hover:bg-violet-50 cursor-pointer"
                    >
                      {u.role === 'admin' ? 'Set User' : 'Make Admin'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <form
          onSubmit={handleSaveSettings}
          className="mt-8 max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 space-y-5"
        >
          <h2 className="font-display text-lg font-bold text-slate-900">
            Google AdSense & AI Configuration
          </h2>

          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div>
              <p className="text-sm font-semibold text-slate-900">Enable Google AdSense</p>
              <p className="text-xs text-slate-500">
                Ads appear only on blog, article, and educational pages (never near generator/download buttons).
              </p>
            </div>
            <input
              type="checkbox"
              checked={cfgForm.adsense_enabled}
              onChange={(e) => setCfgForm({ ...cfgForm, adsense_enabled: e.target.checked })}
              className="h-5 w-5 accent-violet-600 cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              AdSense Publisher ID
            </label>
            <input
              type="text"
              value={cfgForm.adsense_publisher_id}
              onChange={(e) => setCfgForm({ ...cfgForm, adsense_publisher_id: e.target.value })}
              placeholder="ca-pub-xxxxxxxxxxxxxxxx"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono-tabular"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {(['homepage', 'blog', 'article', 'educational'] as const).map((slotKey) => (
              <div key={slotKey}>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Slot ID ({slotKey})
                </label>
                <input
                  type="text"
                  value={cfgForm.adsense_slots[slotKey] || ''}
                  onChange={(e) =>
                    setCfgForm({
                      ...cfgForm,
                      adsense_slots: { ...cfgForm.adsense_slots, [slotKey]: e.target.value },
                    })
                  }
                  placeholder="1234567890"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono-tabular"
                />
              </div>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Default AI Language
              </label>
              <select
                value={cfgForm.ai_default_language}
                onChange={(e) => setCfgForm({ ...cfgForm, ai_default_language: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <option value="ar">Arabic (ar)</option>
                <option value="fr">French (fr)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                AI Image Output Target
              </label>
              <select
                value={cfgForm.ai_image_quality}
                onChange={(e) => setCfgForm({ ...cfgForm, ai_image_quality: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <option value="high">High Resolution 1080×1920 (9:16)</option>
                <option value="standard">Standard 9:16</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 cursor-pointer"
          >
            {lang === 'ar' ? 'حفظ الإعدادات' : 'Enregistrer la configuration'}
          </button>
        </form>
      )}
    </div>
  );
}
