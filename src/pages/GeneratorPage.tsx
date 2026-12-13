import { useState, useRef, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import {
  UploadCloud,
  Sparkles,
  ZoomIn,
  ZoomOut,
  Download,
  RefreshCw,
  BookmarkCheck,
  Edit3,
  PlusCircle,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import type {
  AppLanguage,
  AppRoute,
  DesignLanguage,
  GeneratedDesignResult,
  ProductCategory,
  ProductFormData,
  UserProfile,
} from '../types';
import { getCopy } from '../i18n/translations';
import { fileToBase64, normalizeToExact916Png, validateImageFile } from '../lib/imageUtils';
import { dataRepository } from '../lib/repository';

interface GeneratorPageProps {
  lang: AppLanguage;
  user: UserProfile | null;
  onNavigate: (next: AppRoute) => void;
}

const INITIAL_FORM: ProductFormData = {
  productName: '',
  productDescription: '',
  productBenefits: '',
  category: 'Beauty',
  originalPrice: '',
  promotionalPrice: '',
  specialOffer: '',
  targetAudience: '',
  designLanguage: 'Arabic',
  country: '',
  testimonials: '',
  additionalInstructions: '',
};

const CATEGORIES: ProductCategory[] = [
  'Beauty',
  'Supplements',
  'Electronics',
  'Fashion',
  'Fitness',
  'Home',
];

const DESIGN_LANGUAGES: DesignLanguage[] = ['Arabic', 'Moroccan Darija', 'French'];

export function GeneratorPage({ lang, user, onNavigate }: GeneratorPageProps) {
  const t = getCopy(lang);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [form, setForm] = useState<ProductFormData>({
    ...INITIAL_FORM,
    designLanguage: lang === 'fr' ? 'French' : 'Arabic',
  });
  const [photoData, setPhotoData] = useState<{
    base64: string;
    mimeType: string;
    previewUrl: string;
    fileName: string;
  } | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<GeneratedDesignResult | null>(null);
  const [zoom, setZoom] = useState(1);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState('');
  const [editingMode, setEditingMode] = useState(false);

  const processFile = async (file: File) => {
    setErrorMsg('');
    const check = validateImageFile(file);
    if (!check.valid) {
      setErrorMsg(check.error || 'Invalid file');
      return;
    }
    try {
      const parsed = await fileToBase64(file);
      setPhotoData({
        base64: parsed.base64,
        mimeType: parsed.mimeType,
        previewUrl: parsed.dataUrl,
        fileName: file.name,
      });
    } catch {
      setErrorMsg('Failed to read image.');
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const runGeneration = async () => {
    setErrorMsg('');
    setSaveNotice('');

    if (!form.productName.trim() || !form.productDescription.trim() || !form.promotionalPrice.trim() || !photoData) {
      setErrorMsg(t.generator.validationError);
      return;
    }

    setIsGenerating(true);
    setEditingMode(false);
    setStepIndex(0);

    const progressTimer = window.setInterval(() => {
      setStepIndex((prev) => (prev < 3 ? prev + 1 : prev));
    }, 3200);

    try {
      const response = await fetch('/api/generate-landing-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          productImageBase64: photoData.base64,
          productImageMimeType: photoData.mimeType,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Generation failed.');
      }

      setStepIndex(3);
      // Guarantee exact 9:16 (1080x1920) PNG output without distorting the product
      const exact916Png = await normalizeToExact916Png(data.imageDataUrl);
      setResult({
        imageDataUrl: exact916Png,
        mimeType: 'image/png',
        analysis: data.analysis,
      });
      setZoom(1);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Generation failed.';
      setErrorMsg(msg);
    } finally {
      window.clearInterval(progressTimer);
      setIsGenerating(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runGeneration();
  };

  const handleDownloadPng = () => {
    if (!result) return;
    const link = document.createElement('a');
    link.href = result.imageDataUrl;
    const safeName = form.productName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'landgo-design';
    link.download = `${safeName}-9x16.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSaveToHistory = async () => {
    if (!result) return;
    setSaving(true);
    setSaveNotice('');
    try {
      const saved = await dataRepository.saveDesign(Boolean(user), {
        product_name: form.productName,
        category: form.category,
        language: form.designLanguage,
        country: form.country,
        image_data_url: result.imageDataUrl,
        product_meta: form as unknown as Record<string, unknown>,
      });
      setSaveNotice(
        saved.mode === 'supabase' ? t.generator.savedSuccess : t.generator.savedLocalSuccess,
      );
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateAnother = () => {
    setResult(null);
    setForm({ ...INITIAL_FORM, designLanguage: lang === 'fr' ? 'French' : 'Arabic' });
    setPhotoData(null);
    setSaveNotice('');
    setErrorMsg('');
    setEditingMode(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-3xl">
        <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {t.generator.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
          {t.generator.subtitle}
        </p>
      </div>

      {errorMsg && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
          <div className="flex-1">{errorMsg}</div>
        </div>
      )}

      {/* RESULT VIEW (ONE SINGLE 9:16 VERTICAL IMAGE) */}
      {result && !editingMode ? (
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                <span>{t.generator.resultTitle}</span>
              </div>

              <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white p-1">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
                  className="rounded px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                  aria-label={t.generator.zoomOut}
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="font-mono-tabular px-2 text-xs font-semibold text-slate-700">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(2, Number((z + 0.25).toFixed(2))))}
                  className="rounded px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                  aria-label={t.generator.zoomIn}
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="rounded px-2.5 py-1 text-xs font-semibold text-violet-700 hover:bg-violet-50 cursor-pointer"
                >
                  {lang === 'ar' ? 'معاينة كاملة' : 'Plein écran'}
                </button>
              </div>
            </div>

            <div className="flex justify-center overflow-auto rounded-xl border border-slate-200 bg-slate-900/5 p-4 max-h-[760px]">
              <div
                style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
                className="transition-transform duration-150 w-full max-w-[360px]"
              >
                <img
                  src={result.imageDataUrl}
                  alt={form.productName}
                  onClick={() => setLightboxOpen(true)}
                  className="aspect-[9/16] w-full rounded-xl object-contain shadow-lg cursor-zoom-in bg-slate-950"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {form.category} · {form.designLanguage} · 1080×1920 PNG
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
                  {form.productName}
                </h2>
              </div>

              <div className="grid gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3.5 text-sm font-semibold text-white hover:bg-violet-700 transition-colors cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>{t.generator.downloadPng}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveToHistory}
                  disabled={saving}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-violet-200 bg-violet-50/70 px-5 py-3 text-sm font-semibold text-violet-800 hover:bg-violet-100 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <BookmarkCheck className="h-4 w-4" />
                  <span>{saving ? '...' : t.generator.saveHistory}</span>
                </button>

                {saveNotice && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 flex items-center justify-between gap-2">
                    <span>{saveNotice}</span>
                    <button
                      type="button"
                      onClick={() => onNavigate('dashboard')}
                      className="font-semibold text-violet-700 underline shrink-0 cursor-pointer"
                    >
                      {t.nav.dashboard}
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={runGeneration}
                    disabled={isGenerating}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>{t.generator.regenerate}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingMode(true)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>{t.generator.editDetails}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleCreateAnother}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span>{t.generator.createAnother}</span>
                </button>
              </div>
            </div>

            {result.analysis?.headline && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2 text-xs text-slate-600">
                <p className="font-semibold text-slate-900">
                  {lang === 'ar' ? 'الملخص التسويقي المدمج داخل الصورة:' : 'Structure marketing intégrée :'}
                </p>
                <p><strong className="text-slate-800">{result.analysis.headline}</strong></p>
                <p>{result.analysis.subheadline}</p>
                <p className="text-slate-500">{result.analysis.deliveryNote}</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* PRODUCT INPUT FORM + LIVE UPLOAD PREVIEW */
        <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {t.generator.productName} *
                </label>
                <input
                  type="text"
                  required
                  value={form.productName}
                  onChange={(e) => setForm({ ...form, productName: e.target.value })}
                  placeholder={t.generator.productNamePlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {t.generator.productDescription} *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.productDescription}
                  onChange={(e) => setForm({ ...form, productDescription: e.target.value })}
                  placeholder={t.generator.productDescriptionPlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {t.generator.productBenefits}
                </label>
                <textarea
                  rows={2}
                  value={form.productBenefits}
                  onChange={(e) => setForm({ ...form, productBenefits: e.target.value })}
                  placeholder={t.generator.productBenefitsPlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {t.generator.category}
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as ProductCategory })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {t.gallery.categories[cat]} ({cat})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {t.generator.designLanguage}
                </label>
                <select
                  value={form.designLanguage}
                  onChange={(e) => setForm({ ...form, designLanguage: e.target.value as DesignLanguage })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
                >
                  {DESIGN_LANGUAGES.map((dl) => (
                    <option key={dl} value={dl}>
                      {dl === 'Arabic'
                        ? 'العربية (Arabic)'
                        : dl === 'Moroccan Darija'
                          ? 'الدارجة المغربية (Moroccan Darija)'
                          : 'الفرنسية (Français)'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {t.generator.originalPrice}
                </label>
                <input
                  type="text"
                  value={form.originalPrice}
                  onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                  placeholder="350 DH / 49 €"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-mono-tabular text-slate-900 focus:border-violet-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {t.generator.promotionalPrice} *
                </label>
                <input
                  type="text"
                  required
                  value={form.promotionalPrice}
                  onChange={(e) => setForm({ ...form, promotionalPrice: e.target.value })}
                  placeholder="199 DH / 29 €"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-mono-tabular text-slate-900 focus:border-violet-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {t.generator.specialOffer}
                </label>
                <input
                  type="text"
                  value={form.specialOffer}
                  onChange={(e) => setForm({ ...form, specialOffer: e.target.value })}
                  placeholder={t.generator.specialOfferPlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {t.generator.country}
                </label>
                <input
                  type="text"
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                  placeholder={t.generator.countryPlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {t.generator.targetAudience}
                </label>
                <input
                  type="text"
                  value={form.targetAudience}
                  onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}
                  placeholder={t.generator.targetAudiencePlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {t.generator.testimonials}
                </label>
                <input
                  type="text"
                  value={form.testimonials}
                  onChange={(e) => setForm({ ...form, testimonials: e.target.value })}
                  placeholder={t.generator.testimonialsPlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {t.generator.additionalInstructions}
                </label>
                <textarea
                  rows={2}
                  value={form.additionalInstructions}
                  onChange={(e) => setForm({ ...form, additionalInstructions: e.target.value })}
                  placeholder={t.generator.additionalInstructionsPlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Product Photo Upload + Prominent Generate CTA */}
          <div className="lg:col-span-4 space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <label className="block text-sm font-semibold text-slate-800 mb-3">
                {t.generator.uploadPhoto} *
              </label>

              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-6 text-center transition-colors hover:border-violet-500 hover:bg-violet-50/30 cursor-pointer"
              >
                {photoData ? (
                  <div className="w-full space-y-3">
                    <img
                      src={photoData.previewUrl}
                      alt={photoData.fileName}
                      className="mx-auto max-h-64 rounded-lg object-contain"
                    />
                    <p className="truncate text-xs font-medium text-slate-600">{photoData.fileName}</p>
                    <span className="inline-block text-xs font-semibold text-violet-700 underline">
                      {t.generator.changePhoto}
                    </span>
                  </div>
                ) : (
                  <div className="space-y-2 py-6">
                    <UploadCloud className="mx-auto h-9 w-9 text-violet-600" />
                    <p className="text-sm font-semibold text-slate-800">{t.generator.uploadPhoto}</p>
                    <p className="text-xs text-slate-500">{t.generator.uploadHint}</p>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              <button
                type="submit"
                disabled={isGenerating}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-4 text-sm font-bold text-white shadow-sm hover:bg-violet-700 transition-colors cursor-pointer disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" />
                <span>
                  {isGenerating ? t.generator.generatingSteps[stepIndex] : t.generator.generateBtn}
                </span>
              </button>

              {isGenerating && (
                <div className="mt-5 space-y-2.5 rounded-xl border border-violet-100 bg-violet-50/60 p-4">
                  {t.generator.generatingSteps.map((step, idx) => (
                    <div key={step} className="flex items-center gap-2.5 text-xs">
                      <span
                        className={`h-2 w-2 rounded-full shrink-0 ${
                          idx < stepIndex
                            ? 'bg-emerald-600'
                            : idx === stepIndex
                              ? 'bg-violet-600'
                              : 'bg-slate-300'
                        }`}
                      />
                      <span
                        className={
                          idx <= stepIndex ? 'font-semibold text-slate-900' : 'text-slate-500'
                        }
                      >
                        {step}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </form>
      )}

      {/* Fullscreen Zoom Lightbox */}
      {lightboxOpen && result && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 end-4 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25 cursor-pointer"
            aria-label="Close zoom view"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={result.imageDataUrl}
            alt={form.productName}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] aspect-[9/16] rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
