import { useState, useEffect, type FormEvent } from 'react';
import {
  Download,
  Trash2,
  Edit3,
  LogOut,
  Image as ImageIcon,
  Globe,
  Settings,
  CheckCircle2,
  AlertCircle,
  HardDrive,
} from 'lucide-react';
import type {
  AppLanguage,
  AppRoute,
  GeneratedPageRecord,
  SavedDesignRecord,
  UserProfile,
  WebsiteProject,
} from '../types';
import { getCopy } from '../i18n/translations';
import { authFetch, getSupabaseClient } from '../lib/supabaseClient';
import { dataRepository, type StorageMode } from '../lib/repository';

interface DashboardPageProps {
  lang: AppLanguage;
  user: UserProfile | null;
  onNavigate: (next: AppRoute) => void;
  onEditPageInBuilder: (page: GeneratedPageRecord) => void;
  onProfileUpdated: () => Promise<void>;
  onLogout: () => Promise<void>;
}

export function DashboardPage({
  lang,
  user,
  onNavigate,
  onEditPageInBuilder,
  onProfileUpdated,
  onLogout,
}: DashboardPageProps) {
  const t = getCopy(lang);
  const [activeTab, setActiveTab] = useState<'designs' | 'websites' | 'settings'>('designs');
  const [storageMode, setStorageMode] = useState<StorageMode>(user ? 'supabase' : 'local');
  const [designs, setDesigns] = useState<SavedDesignRecord[]>([]);
  const [websites, setWebsites] = useState<WebsiteProject[]>([]);
  const [pages, setPages] = useState<GeneratedPageRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || '');
  const [newPassword, setNewPassword] = useState('');
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (user) {
      setFullName(user.full_name);
      setAvatarUrl(user.avatar_url);
    }
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    try {
      const isCloud = Boolean(user);
      const [dRes, wRes] = await Promise.all([
        dataRepository.listDesigns(isCloud),
        dataRepository.listWebsitesAndPages(isCloud),
      ]);
      setStorageMode(dRes.mode);
      setDesigns(dRes.designs);
      setWebsites(wRes.websites);
      setPages(wRes.pages);
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.id]);

  const handleDeleteDesign = async (id: string) => {
    try {
      await dataRepository.deleteDesign(Boolean(user), id);
      setDesigns((prev) => prev.filter((d) => d.id !== id));
    } catch {
      // Ignore
    }
  };

  const handleDeleteWebsite = async (id: string) => {
    try {
      await dataRepository.deleteWebsite(Boolean(user), id);
      setWebsites((prev) => prev.filter((w) => w.id !== id));
      setPages((prev) => prev.filter((p) => p.website_id !== id));
    } catch {
      // Ignore
    }
  };

  const handleDownloadDesign = (d: SavedDesignRecord) => {
    const a = document.createElement('a');
    a.href = d.image_data_url;
    a.download = `${d.product_name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'landgo'}-9x16.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setNotice('');
    setErrorMsg('');
    try {
      const res = await authFetch('/api/me', {
        method: 'PUT',
        body: JSON.stringify({ full_name: fullName, avatar_url: avatarUrl }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update profile.');

      if (newPassword.trim().length >= 6) {
        const supabase = await getSupabaseClient();
        if (supabase) {
          const { error } = await supabase.auth.updateUser({ password: newPassword.trim() });
          if (error) throw error;
          setNewPassword('');
        }
      }

      await onProfileUpdated();
      setNotice(t.dashboard.profileSaved);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {t.dashboard.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {user ? (
              <>
                {user.full_name} · <span className="font-mono-tabular">{user.email}</span>
              </>
            ) : lang === 'ar' ? (
              'مساحة العمل المحلية — تخزين مؤقت في المتصفح جاهز للاستخدام الفوري'
            ) : (
              'Espace local — stockage temporaire dans le navigateur prêt à l’emploi'
            )}
          </p>
        </div>

        {user ? (
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer w-fit"
          >
            <LogOut className="h-4 w-4" />
            <span>{t.nav.logout}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate('auth')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-violet-700 hover:bg-violet-50 cursor-pointer w-fit"
          >
            <span>{t.nav.login}</span>
          </button>
        )}
      </div>

      {storageMode === 'local' && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
          <HardDrive className="h-4 w-4 shrink-0 text-violet-600 mt-0.5" />
          <p className="leading-relaxed">
            {lang === 'ar'
              ? 'أنت تعمل الآن على التخزين المحلي للمتصفح لأغراض التجربة والتطوير الفوري. التصاميم والمواقع المحفوظة هنا مستقلة تماماً عن قاعدة بيانات Supabase السحابية.'
              : 'Vous utilisez actuellement le stockage local du navigateur pour la démonstration immédiate. Ces données locales sont strictement séparées de la base cloud Supabase.'}
          </p>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1.5 w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('designs')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
            activeTab === 'designs' ? 'bg-white text-violet-700 shadow-xs' : 'text-slate-600'
          }`}
        >
          <ImageIcon className="h-3.5 w-3.5" />
          <span>{t.dashboard.tabs.designs} ({designs.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('websites')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
            activeTab === 'websites' ? 'bg-white text-violet-700 shadow-xs' : 'text-slate-600'
          }`}
        >
          <Globe className="h-3.5 w-3.5" />
          <span>{t.dashboard.tabs.websites} ({websites.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
            activeTab === 'settings' ? 'bg-white text-violet-700 shadow-xs' : 'text-slate-600'
          }`}
        >
          <Settings className="h-3.5 w-3.5" />
          <span>{t.dashboard.tabs.settings}</span>
        </button>
      </div>

      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-slate-100" />
          ))}
        </div>
      ) : activeTab === 'designs' ? (
        designs.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-4">
            <p className="text-sm text-slate-600">{t.dashboard.emptyDesigns}</p>
            <button
              type="button"
              onClick={() => onNavigate('generator')}
              className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 cursor-pointer"
            >
              {t.nav.createNow}
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {designs.map((d) => (
              <div key={d.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white flex flex-col">
                <div className="aspect-[9/16] bg-slate-950 overflow-hidden">
                  <img
                    src={d.image_data_url}
                    alt={d.product_name}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="p-4 space-y-3">
                  <div>
                    <p className="text-xs text-slate-500">{d.category} · {d.language}</p>
                    <h3 className="truncate font-display text-sm font-bold text-slate-900">
                      {d.product_name}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownloadDesign(d)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-700 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{t.dashboard.download}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteDesign(d.id)}
                      aria-label={t.dashboard.delete}
                      className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : activeTab === 'websites' ? (
        websites.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-4">
            <p className="text-sm text-slate-600">{t.dashboard.emptyWebsites}</p>
            <button
              type="button"
              onClick={() => onNavigate('website-builder')}
              className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 cursor-pointer"
            >
              {t.nav.websiteBuilder}
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {websites.map((w) => {
              const linkedPage = pages.find((p) => p.website_id === w.id);
              return (
                <div key={w.id} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-lg font-bold text-slate-900">{w.name}</h3>
                      <p className="mt-1 text-xs text-slate-500 line-clamp-2">{w.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteWebsite(w.id)}
                      className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <span className="font-mono-tabular text-xs text-slate-400">
                      {new Date(w.updated_at).toLocaleDateString(lang === 'ar' ? 'ar-MA' : 'fr-FR')}
                    </span>
                    {linkedPage && (
                      <button
                        type="button"
                        onClick={() => onEditPageInBuilder(linkedPage)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-violet-50 px-3.5 py-2 text-xs font-semibold text-violet-700 hover:bg-violet-100 cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>{t.dashboard.openInBuilder}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : !user ? (
        <div className="mt-8 max-w-xl rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">
            {t.dashboard.tabs.settings}
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            {lang === 'ar'
              ? 'إدارة الحساب الشخصي والمزامنة السحابية متاحة فور تسجيل الدخول عند ربط مشروع Supabase. يمكنك متابعة العمل على التصاميم وبناء المواقع محلياً دون قيود.'
              : 'La gestion du profil et la synchronisation cloud sont disponibles dès que vous vous connectez avec Supabase. Vous pouvez continuer à créer et sauvegarder localement sans restriction.'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('auth')}
            className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 cursor-pointer"
          >
            {t.nav.login}
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSaveProfile}
          className="mt-8 max-w-xl rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
        >
          {notice && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>{notice}</span>
            </div>
          )}
          {errorMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.auth.fullName}
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {lang === 'ar' ? 'رابط الصورة الرمزية (اختياري)' : 'URL de l’avatar (optionnel)'}
            </label>
            <input
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {lang === 'ar' ? 'تغيير كلمة المرور (اختياري)' : 'Nouveau mot de passe (optionnel)'}
            </label>
            <input
              type="password"
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 cursor-pointer"
          >
            {t.dashboard.saveProfile}
          </button>
        </form>
      )}
    </div>
  );
}
