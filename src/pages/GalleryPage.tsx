import { useState } from 'react';
import { X, ZoomIn } from 'lucide-react';
import type { AppLanguage, AppRoute, ProductCategory } from '../types';
import { getCopy } from '../i18n/translations';
import { GALLERY_EXAMPLES, type GalleryExample } from '../data/galleryItems';

interface GalleryPageProps {
  lang: AppLanguage;
  onNavigate: (next: AppRoute) => void;
}

const CATEGORIES: ('All' | ProductCategory)[] = [
  'All',
  'Beauty',
  'Supplements',
  'Electronics',
  'Fashion',
  'Fitness',
  'Home',
];

export function GalleryPage({ lang, onNavigate }: GalleryPageProps) {
  const t = getCopy(lang);
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');
  const [activeExample, setActiveExample] = useState<GalleryExample | null>(null);

  const filtered =
    selectedCategory === 'All'
      ? GALLERY_EXAMPLES
      : GALLERY_EXAMPLES.filter((item) => item.category === selectedCategory);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-extrabold text-slate-900">
            {t.gallery.title}
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">{t.gallery.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('generator')}
          className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {t.nav.createNow}
        </button>
      </div>

      {/* Category Filter Tabs */}
      <div className="mt-8 flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1.5 w-fit">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              selectedCategory === cat
                ? 'bg-white text-violet-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {cat === 'All' ? t.gallery.all : t.gallery.categories[cat]}
          </button>
        ))}
      </div>

      {/* 9:16 Gallery Grid */}
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <div
            key={item.id}
            onClick={() => setActiveExample(item)}
            className="group cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-white transition-transform duration-200 hover:-translate-y-1"
          >
            <div className="relative aspect-[9/16] overflow-hidden bg-slate-900">
              <img
                src={item.image}
                alt={lang === 'ar' ? item.titleAr : item.titleFr}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="absolute top-3 end-3 rounded-lg bg-black/55 p-2 text-white opacity-0 transition-opacity group-hover:opacity-100">
                <ZoomIn className="h-4 w-4" />
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5 text-white">
                <p className="text-xs font-medium text-slate-200">
                  {t.gallery.categories[item.category]} · 9:16
                </p>
                <h2 className="mt-1 font-display text-lg font-bold">
                  {lang === 'ar' ? item.titleAr : item.titleFr}
                </h2>
                <p className="mt-1 text-xs text-slate-200">
                  {lang === 'ar' ? item.headlineAr : item.headlineFr}
                </p>
                <div className="mt-3 flex items-center gap-2 font-mono-tabular text-sm">
                  <span className="font-bold text-white">{item.promoPrice}</span>
                  <span className="text-xs text-slate-300 line-through">{item.originalPrice}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox Modal */}
      {activeExample && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          onClick={() => setActiveExample(null)}
        >
          <button
            type="button"
            onClick={() => setActiveExample(null)}
            className="absolute top-4 end-4 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] flex-col items-center gap-3"
          >
            <img
              src={activeExample.image}
              alt={lang === 'ar' ? activeExample.titleAr : activeExample.titleFr}
              className="max-h-[82vh] aspect-[9/16] rounded-2xl object-contain shadow-2xl"
            />
            <p className="text-sm font-semibold text-white">
              {lang === 'ar' ? activeExample.titleAr : activeExample.titleFr} — {activeExample.paletteLabel}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
