import { useState, useEffect, type FormEvent } from 'react';
import {
  Sparkles,
  Monitor,
  Tablet,
  Smartphone,
  Code2,
  Eye,
  Save,
  Download,
  FolderOpen,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import type {
  AppLanguage,
  AppRoute,
  GeneratedPageRecord,
  UserProfile,
  WebsiteProject,
} from '../types';
import { getCopy } from '../i18n/translations';
import { dataRepository } from '../lib/repository';

interface WebsiteBuilderPageProps {
  lang: AppLanguage;
  user: UserProfile | null;
  onNavigate: (next: AppRoute) => void;
  initialEditPage?: GeneratedPageRecord | null;
  onClearInitialEdit?: () => void;
}

export function WebsiteBuilderPage({
  lang,
  user,
  onNavigate,
  initialEditPage,
  onClearInitialEdit,
}: WebsiteBuilderPageProps) {
  const t = getCopy(lang);

  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState('E-commerce');
  const [siteLang, setSiteLang] = useState<'ar' | 'fr' | 'darija'>(lang);
  const [accentStyle, setAccentStyle] = useState('Purple & White Modern SaaS');
  const [description, setDescription] = useState('');

  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [notice, setNotice] = useState('');

  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  const [pageId, setPageId] = useState<string | null>(null);
  const [pageTitle, setPageTitle] = useState('');
  const [pageSlug, setPageSlug] = useState('home');
  const [htmlContent, setHtmlContent] = useState('');
  const [cssContent, setCssContent] = useState('');
  const [websiteMeta, setWebsiteMeta] = useState<Record<string, unknown>>({});

  const [savedWebsites, setSavedWebsites] = useState<WebsiteProject[]>([]);
  const [savedPages, setSavedPages] = useState<GeneratedPageRecord[]>([]);

  const loadSaved = async () => {
    try {
      const data = await dataRepository.listWebsitesAndPages(Boolean(user));
      setSavedWebsites(data.websites || []);
      setSavedPages(data.pages || []);
    } catch {
      // Ignore silent load failures
    }
  };

  useEffect(() => {
    loadSaved();
  }, [user]);

  useEffect(() => {
    if (initialEditPage) {
      setPageId(initialEditPage.id);
      setPageTitle(initialEditPage.title);
      setPageSlug(initialEditPage.slug);
      setHtmlContent(initialEditPage.html_content);
      setCssContent(initialEditPage.css_content);
      setBusinessName(initialEditPage.title);
      setActiveTab('preview');
      onClearInitialEdit?.();
    }
  }, [initialEditPage]);

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setNotice('');

    if (!businessName.trim() || !description.trim()) {
      setErrorMsg(
        lang === 'ar'
          ? 'يرجى إدخال اسم المشروع ووصف الموقع المطلوب.'
          : 'Veuillez renseigner le nom du projet et la description du site.',
      );
      return;
    }

    setGenerating(true);
    try {
      const res = await fetch('/api/generate-website', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName,
          category,
          language: siteLang,
          accentStyle,
          description,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed.');

      const site = data.website;
      setPageId(null);
      setPageTitle(site.title || businessName);
      setPageSlug(site.slug || 'home');
      setHtmlContent(site.html_content || '');
      setCssContent(site.css_content || '');
      setWebsiteMeta({
        summary: site.summary,
        sections: site.sections || [],
        language: siteLang,
      });
      setActiveTab('preview');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Website generation failed.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!htmlContent.trim()) return;
    setErrorMsg('');
    setNotice('');
    setSaving(true);
    try {
      const isCloud = Boolean(user);
      if (pageId) {
        const res = await dataRepository.updatePage(isCloud, pageId, {
          title: pageTitle || businessName,
          slug: pageSlug || 'home',
          html_content: htmlContent,
          css_content: cssContent,
        });
        setNotice(
          res.mode === 'supabase'
            ? lang === 'ar'
              ? 'تم تحديث الصفحة المحفوظة في Supabase بنجاح.'
              : 'Page mise à jour dans Supabase avec succès.'
            : lang === 'ar'
              ? 'تم تحديث الصفحة محلياً في هذا المتصفح.'
              : 'Page mise à jour localement dans ce navigateur.',
        );
      } else {
        const res = await dataRepository.saveWebsiteProject(isCloud, {
          name: businessName || pageTitle,
          description,
          website_content: websiteMeta,
          title: pageTitle || businessName,
          slug: pageSlug || 'home',
          html_content: htmlContent,
          css_content: cssContent,
        });
        setPageId(res.page?.id || null);
        setNotice(
          res.mode === 'supabase'
            ? lang === 'ar'
              ? 'تم حفظ الموقع والصفحة في حسابك السحابي.'
              : 'Site et page enregistrés dans votre compte cloud.'
            : lang === 'ar'
              ? 'تم حفظ المشروع محلياً في المتصفح (وضع العرض التجريبي).'
              : 'Projet enregistré localement dans le navigateur (mode démo).',
        );
      }
      await loadSaved();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadHtml = () => {
    if (!htmlContent) return;
    const dir = siteLang === 'fr' ? 'ltr' : 'rtl';
    const doc = `<!doctype html>
<html lang="${siteLang === 'fr' ? 'fr' : 'ar'}" dir="${dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${pageTitle || businessName || 'LANDGO Website'}</title>
  <style>${cssContent}</style>
</head>
<body>
${htmlContent}
</body>
</html>`;
    const blob = new Blob([doc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(pageSlug || 'landgo-site').replace(/[^a-z0-9-]/gi, '-')}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleOpenSavedPage = (page: GeneratedPageRecord) => {
    setPageId(page.id);
    setPageTitle(page.title);
    setPageSlug(page.slug);
    setHtmlContent(page.html_content);
    setCssContent(page.css_content);
    setBusinessName(page.title);
    setActiveTab('preview');
    setNotice('');
  };

  const srcDoc = `<!doctype html>
<html lang="${siteLang === 'fr' ? 'fr' : 'ar'}" dir="${siteLang === 'fr' ? 'ltr' : 'rtl'}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; }
    ${cssContent}
  </style>
</head>
<body>
${htmlContent}
</body>
</html>`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-3xl">
        <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {t.websiteBuilder.title}
        </h1>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          {t.websiteBuilder.subtitle}
        </p>
      </div>

      {errorMsg && (
        <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {notice && (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>{notice}</span>
          </div>
          {!user && (
            <button
              type="button"
              onClick={() => onNavigate('auth')}
              className="font-semibold text-violet-700 underline shrink-0 cursor-pointer"
            >
              {t.nav.login}
            </button>
          )}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Left Sidebar: Prompt + Saved Projects */}
        <div className="lg:col-span-4 space-y-6">
          <form
            onSubmit={handleGenerate}
            className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
          >
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                {t.websiteBuilder.businessName} *
              </label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Atlas Honey / Studio Lumière"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violet-600 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.websiteBuilder.category}
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-violet-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.websiteBuilder.language}
                </label>
                <select
                  value={siteLang}
                  onChange={(e) => setSiteLang(e.target.value as 'ar' | 'fr' | 'darija')}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-violet-600 focus:outline-none"
                >
                  <option value="ar">العربية</option>
                  <option value="darija">الدارجة المغربية</option>
                  <option value="fr">Français</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.websiteBuilder.style}
              </label>
              <input
                type="text"
                value={accentStyle}
                onChange={(e) => setAccentStyle(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-violet-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                {t.websiteBuilder.description} *
              </label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t.websiteBuilder.descriptionPlaceholder}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violet-600 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={generating}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700 transition-colors cursor-pointer disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4" />
              <span>{generating ? t.websiteBuilder.generating : t.websiteBuilder.generateBtn}</span>
            </button>
          </form>

          {/* Saved Projects List */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <FolderOpen className="h-4 w-4 text-violet-600" />
              <span>{t.websiteBuilder.savedProjects}</span>
            </div>

            {savedPages.length === 0 ? (
              <p className="text-xs text-slate-500 leading-relaxed">
                {t.websiteBuilder.noSavedProjects}
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {savedPages.map((pg) => {
                  const parentSite = savedWebsites.find((w) => w.id === pg.website_id);
                  return (
                    <li key={pg.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {parentSite?.name || pg.title}
                        </p>
                        <p className="truncate text-xs text-slate-500">/{pg.slug}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleOpenSavedPage(pg)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-violet-700 hover:bg-violet-50 shrink-0 cursor-pointer"
                      >
                        {t.websiteBuilder.reopen}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Right Workspace: Live Preview & HTML/CSS Editor */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/70 px-4 py-3">
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  activeTab === 'preview' ? 'bg-violet-600 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>{t.websiteBuilder.previewTab}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('code')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  activeTab === 'code' ? 'bg-violet-600 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>{t.websiteBuilder.codeTab}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {activeTab === 'preview' && (
                <div className="hidden sm:flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
                  <button
                    type="button"
                    onClick={() => setViewport('desktop')}
                    aria-label="Desktop view"
                    className={`rounded p-1.5 cursor-pointer ${viewport === 'desktop' ? 'bg-slate-100 text-violet-700' : 'text-slate-500'}`}
                  >
                    <Monitor className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewport('tablet')}
                    aria-label="Tablet view"
                    className={`rounded p-1.5 cursor-pointer ${viewport === 'tablet' ? 'bg-slate-100 text-violet-700' : 'text-slate-500'}`}
                  >
                    <Tablet className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewport('mobile')}
                    aria-label="Mobile view"
                    className={`rounded p-1.5 cursor-pointer ${viewport === 'mobile' ? 'bg-slate-100 text-violet-700' : 'text-slate-500'}`}
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={handleSave}
                disabled={!htmlContent || saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-violet-700 disabled:opacity-40 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{pageId ? t.websiteBuilder.updatePage : t.websiteBuilder.saveProject}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadHtml}
                disabled={!htmlContent}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.websiteBuilder.downloadHtml}</span>
              </button>
            </div>
          </div>

          {!htmlContent ? (
            <div className="flex min-h-[540px] flex-col items-center justify-center p-8 text-center text-slate-500">
              <Monitor className="h-10 w-10 text-slate-300 mb-3" />
              <p className="text-sm font-medium text-slate-700">
                {lang === 'ar'
                  ? 'صف موقعك في النموذج المجاور لتوليد الصفحات ومعاينتها مباشرة.'
                  : 'Décrivez votre site dans le panneau de gauche pour générer et prévisualiser vos pages.'}
              </p>
            </div>
          ) : activeTab === 'preview' ? (
            <div className="bg-slate-100 p-4 flex justify-center">
              <iframe
                title="AI Website Preview"
                sandbox="allow-same-origin"
                srcDoc={srcDoc}
                className={`h-[640px] rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-200 ${
                  viewport === 'desktop'
                    ? 'w-full'
                    : viewport === 'tablet'
                      ? 'w-[768px] max-w-full'
                      : 'w-[390px] max-w-full'
                }`}
              />
            </div>
          ) : (
            <div className="p-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.websiteBuilder.pageTitle}
                  </label>
                  <input
                    type="text"
                    value={pageTitle}
                    onChange={(e) => setPageTitle(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.websiteBuilder.pageSlug}
                  </label>
                  <input
                    type="text"
                    value={pageSlug}
                    onChange={(e) => setPageSlug(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono-tabular"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  HTML Content
                </label>
                <textarea
                  rows={10}
                  dir="ltr"
                  value={htmlContent}
                  onChange={(e) => setHtmlContent(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-950 p-3 font-mono-tabular text-xs text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  CSS Content
                </label>
                <textarea
                  rows={8}
                  dir="ltr"
                  value={cssContent}
                  onChange={(e) => setCssContent(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-950 p-3 font-mono-tabular text-xs text-sky-200"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
