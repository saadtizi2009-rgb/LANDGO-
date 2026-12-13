import { useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, Sparkles, Layers, Globe, Download } from 'lucide-react';
import type { AppLanguage, AppRoute, BlogPost, PublicSiteSettings } from '../types';
import { getCopy } from '../i18n/translations';
import { GALLERY_EXAMPLES } from '../data/galleryItems';
import { AdSenseSlot } from '../components/AdSenseSlot';

interface HomePageProps {
  lang: AppLanguage;
  onNavigate: (next: AppRoute, slug?: string) => void;
  posts: BlogPost[];
  settings: PublicSiteSettings | null;
}

export function HomePage({ lang, onNavigate, posts, settings }: HomePageProps) {
  const t = getCopy(lang);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  const faqs =
    lang === 'ar'
      ? [
          {
            q: 'ما الذي ينتجه مولد LANDGO بالضبط؟',
            a: 'ينتج LANDGO صورة إعلانية واحدة كاملة عالية الدقة بصيغة عمودية 9:16 تضم العنوان التسويقي، صورة المنتج الأصلية، الفوائد، السعر الترويجي، وتفاصيل التوصيل وزر الطلب جاهزة للتحميل بصيغة PNG.',
          },
          {
            q: 'هل يحافظ الذكاء الاصطناعي على شكل عبوة المنتج الحقيقية؟',
            a: 'نعم، يستخدم المحرك صورتك المرجعية المرفوعة لفهم أبعاد العبوة والشعار والألوان، مع دمجها في بيئة إعلانية احترافية متناسقة دون تشويه.',
          },
          {
            q: 'ما هي اللغات المدعومة في التصاميم؟',
            a: 'يدعم LANDGO اللغة العربية الفصحى، والدارجة المغربية، واللغة الفرنسية سواء في مولد صفحات الهبوط 9:16 أو في باني المواقع.',
          },
          {
            q: 'ما الفرق بين مولد الصور 9:16 وباني المواقع؟',
            a: 'مولد 9:16 مخصص لإنتاج صورة إعلانية عمودية واحدة جاهزة لصفحات البيع والإعلانات، بينما يتيح لك باني المواقع إنشاء صفحات HTML و CSS متعددة الأقسام وتعديلها وحفظها في حسابك.',
          },
        ]
      : [
          {
            q: 'Que génère exactement le générateur LANDGO ?',
            a: 'LANDGO produit une seule image publicitaire verticale complète au format exact 9:16 réunissant accroche, photo produit fidèle, bénéfices, prix promo, livraison et appel à l’action en PNG haute résolution.',
          },
          {
            q: 'Le packaging original de mon produit est-il préservé ?',
            a: 'Oui. L’IA analyse votre photo importée comme référence visuelle pour conserver fidèlement les proportions, couleurs et étiquettes du produit.',
          },
          {
            q: 'Quelles langues sont prises en charge ?',
            a: 'LANDGO génère vos visuels publicitaires et vos sites web en arabe standard, darija marocaine et français avec mise en page RTL ou LTR native.',
          },
          {
            q: 'Puis-je sauvegarder et modifier mes créations ?',
            a: 'Oui. Connectez-vous pour enregistrer vos designs 9:16 et vos projets HTML/CSS dans votre tableau de bord et y revenir à tout moment.',
          },
        ];

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-br from-violet-50/75 via-white to-sky-50/80">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid items-stretch gap-12 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="mb-4 text-sm font-semibold text-violet-700">
                {t.slogan}
              </p>
              <h1 className="font-display text-4xl font-extrabold leading-[1.15] tracking-tight text-slate-900 sm:text-5xl lg:text-[3.35rem]">
                {t.hero.headline}
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                {t.hero.description}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('generator')}
                  className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-violet-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{t.hero.ctaPrimary}</span>
                  <ArrowIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('website-builder')}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{t.hero.ctaSecondary}</span>
                </button>
              </div>
            </div>

            {/* Dominant 9:16 Visual Showcase */}
            <div className="flex items-center justify-center lg:col-span-5">
              <div className="grid grid-cols-2 gap-4 w-full max-w-md">
                <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-2 shadow-sm">
                  <div className="relative aspect-[9/16] overflow-hidden rounded-xl bg-rose-50">
                    <img
                      src={GALLERY_EXAMPLES[0].image}
                      alt={lang === 'ar' ? GALLERY_EXAMPLES[0].titleAr : GALLERY_EXAMPLES[0].titleFr}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 text-white">
                      <p className="text-[11px] font-medium text-rose-200">{GALLERY_EXAMPLES[0].category}</p>
                      <p className="text-xs font-bold leading-snug">
                        {lang === 'ar' ? GALLERY_EXAMPLES[0].titleAr : GALLERY_EXAMPLES[0].titleFr}
                      </p>
                      <p className="mt-1 font-mono-tabular text-xs font-semibold text-white">
                        {GALLERY_EXAMPLES[0].promoPrice}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-2 shadow-sm">
                  <div className="relative aspect-[9/16] overflow-hidden rounded-xl bg-slate-900">
                    <img
                      src={GALLERY_EXAMPLES[2].image}
                      alt={lang === 'ar' ? GALLERY_EXAMPLES[2].titleAr : GALLERY_EXAMPLES[2].titleFr}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3 text-white">
                      <p className="text-[11px] font-medium text-sky-300">{GALLERY_EXAMPLES[2].category}</p>
                      <p className="text-xs font-bold leading-snug">
                        {lang === 'ar' ? GALLERY_EXAMPLES[2].titleAr : GALLERY_EXAMPLES[2].titleFr}
                      </p>
                      <p className="mt-1 font-mono-tabular text-xs font-semibold text-white">
                        {GALLERY_EXAMPLES[2].promoPrice}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column metric strip below hero */}
          <div className="mt-12 grid grid-cols-2 gap-4 border-t border-slate-200/80 pt-8 lg:grid-cols-4">
            {t.hero.metrics.map((m) => (
              <div key={m.value} className="space-y-1">
                <p className="font-mono-tabular text-xl font-bold text-slate-900 sm:text-2xl">{m.value}</p>
                <p className="text-xs text-slate-600 sm:text-sm">{m.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Example 9:16 Designs Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              {t.home.examplesTitle}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
              {t.home.examplesSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('gallery')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-700 hover:text-violet-800 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{t.home.viewAllGallery}</span>
            <ArrowIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {GALLERY_EXAMPLES.slice(0, 5).map((item) => (
            <div
              key={item.id}
              onClick={() => onNavigate('gallery')}
              className="group cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-white transition-transform duration-200 hover:-translate-y-1"
            >
              <div className="relative aspect-[9/16] overflow-hidden bg-slate-100">
                <img
                  src={item.image}
                  alt={lang === 'ar' ? item.titleAr : item.titleFr}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-3.5 text-white">
                  <p className="text-[11px] font-medium text-slate-200">
                    {item.category} · 9:16
                  </p>
                  <p className="mt-0.5 text-sm font-bold">
                    {lang === 'ar' ? item.titleAr : item.titleFr}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-slate-200/80 bg-slate-50/70">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            {t.home.howTitle}
          </h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {t.home.steps.map((step) => (
              <div
                key={step.num}
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <p className="font-mono-tabular text-sm font-bold text-violet-700">
                  {step.num}
                </p>
                <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Capabilities Asymmetric Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          {t.home.featuresTitle}
        </h2>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {t.home.features.map((feat, idx) => {
            const icons = [Sparkles, Layers, Globe, Download];
            const Icon = icons[idx % icons.length];
            return (
              <div
                key={feat.title}
                className="rounded-2xl border border-slate-200 bg-white p-7 flex items-start gap-4"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900">{feat.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{feat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Configurable AdSense Placement on Informational Content */}
        <AdSenseSlot settings={settings} placement="homepage" />
      </section>

      {/* FAQ Section */}
      <section className="border-t border-slate-200/80 bg-slate-50/50">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl text-center">
            {t.home.faqTitle}
          </h2>
          <div className="mt-8 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="p-5 sm:p-6">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 text-start font-semibold text-slate-900 cursor-pointer"
                  >
                    <span className="text-sm sm:text-base">{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-violet-600' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{item.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Latest Blog Articles */}
      {posts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              {t.home.blogTitle}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('blog')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-700 hover:text-violet-800 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{t.home.viewAllBlog}</span>
              <ArrowIcon className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {posts.slice(0, 3).map((post) => {
              const title = lang === 'fr' && post.title_fr ? post.title_fr : post.title;
              const excerpt = lang === 'fr' && post.excerpt_fr ? post.excerpt_fr : post.excerpt;
              return (
                <article
                  key={post.id}
                  onClick={() => onNavigate('article', post.slug)}
                  className="cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-white transition-transform duration-200 hover:-translate-y-1 flex flex-col"
                >
                  {post.featured_image && (
                    <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                      <img
                        src={post.featured_image}
                        alt={title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>{post.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {new Date(post.published_at || post.created_at).toLocaleDateString(
                          lang === 'ar' ? 'ar-MA' : 'fr-FR',
                        )}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-base font-bold leading-snug text-slate-900">
                      {title}
                    </h3>
                    {excerpt && (
                      <p className="mt-2 line-clamp-2 text-sm text-slate-600">{excerpt}</p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
