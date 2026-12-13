import { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { AppLanguage, AppRoute, BlogPost, PublicSiteSettings } from '../types';
import { getCopy } from '../i18n/translations';
import { AdSenseSlot } from '../components/AdSenseSlot';

interface BlogPageProps {
  lang: AppLanguage;
  posts: BlogPost[];
  activeSlug: string | null;
  onNavigate: (next: AppRoute, slug?: string) => void;
  settings: PublicSiteSettings | null;
}

const BLOG_CATEGORIES = [
  'All',
  'E-commerce',
  'Facebook Ads',
  'Advertising Design',
  'Landing Page Optimization',
  'Product Photography',
  'AI Marketing',
  'Online Business',
];

export function BlogPage({ lang, posts, activeSlug, onNavigate, settings }: BlogPageProps) {
  const t = getCopy(lang);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const BackArrow = lang === 'ar' ? ArrowRight : ArrowLeft;

  const activePost = activeSlug ? posts.find((p) => p.slug === activeSlug) : null;

  useEffect(() => {
    if (activePost) {
      const seoTitle =
        activePost.seo_title || (lang === 'fr' && activePost.title_fr ? activePost.title_fr : activePost.title);
      document.title = `${seoTitle} | LANDGO`;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc && activePost.meta_description) {
        metaDesc.setAttribute('content', activePost.meta_description);
      }
    } else {
      document.title = `${t.blog.title} | LANDGO`;
    }
  }, [activePost, lang, t.blog.title]);

  if (activePost) {
    const title = lang === 'fr' && activePost.title_fr ? activePost.title_fr : activePost.title;
    const content = lang === 'fr' && activePost.content_fr ? activePost.content_fr : activePost.content;

    return (
      <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate('blog')}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-violet-700 hover:text-violet-800 cursor-pointer"
        >
          <BackArrow className="h-4 w-4" />
          <span>{t.blog.backToBlog}</span>
        </button>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>{activePost.category}</span>
          <span aria-hidden="true">·</span>
          <span>
            {t.blog.publishedOn}{' '}
            <span className="font-mono-tabular">
              {new Date(activePost.published_at || activePost.created_at).toLocaleDateString(
                lang === 'ar' ? 'ar-MA' : 'fr-FR',
              )}
            </span>
          </span>
        </div>

        <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
          {title}
        </h1>

        {activePost.featured_image && (
          <div className="mt-6 aspect-[16/9] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            <img
              src={activePost.featured_image}
              alt={title}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <AdSenseSlot settings={settings} placement="article" />

        <div className="mt-8 space-y-4 text-base leading-relaxed text-slate-700">
          {content.split('\n\n').map((block, idx) => {
            if (block.startsWith('## ')) {
              return (
                <h2 key={idx} className="pt-4 font-display text-2xl font-bold text-slate-900">
                  {block.replace(/^##\s+/, '')}
                </h2>
              );
            }
            if (block.startsWith('### ')) {
              return (
                <h3 key={idx} className="pt-3 font-display text-xl font-bold text-slate-900">
                  {block.replace(/^###\s+/, '')}
                </h3>
              );
            }
            if (block.includes('\n- ') || block.startsWith('- ') || /^\d+\.\s/.test(block)) {
              const lines = block.split('\n').filter(Boolean);
              return (
                <ul key={idx} className="space-y-2 ps-5 list-disc text-slate-700">
                  {lines.map((line, lIdx) => (
                    <li key={lIdx}>{line.replace(/^(-|\d+\.)\s+/, '').replace(/\*\*/g, '')}</li>
                  ))}
                </ul>
              );
            }
            return <p key={idx}>{block}</p>;
          })}
        </div>
      </article>
    );
  }

  const filteredPosts =
    selectedCategory === 'All'
      ? posts
      : posts.filter((p) => p.category.toLowerCase() === selectedCategory.toLowerCase());

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <h1 className="font-display text-3xl font-extrabold text-slate-900">{t.blog.title}</h1>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">{t.blog.subtitle}</p>
      </div>

      <div className="mt-7 flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1.5 w-fit">
        {BLOG_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              selectedCategory === cat
                ? 'bg-white text-violet-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {cat === 'All' ? t.blog.allCategories : cat}
          </button>
        ))}
      </div>

      <AdSenseSlot settings={settings} placement="blog" />

      {filteredPosts.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          {lang === 'ar' ? 'لا توجد مقالات في هذا التصنيف حالياً.' : 'Aucun article dans cette catégorie pour le moment.'}
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredPosts.map((post) => {
            const title = lang === 'fr' && post.title_fr ? post.title_fr : post.title;
            const excerpt = lang === 'fr' && post.excerpt_fr ? post.excerpt_fr : post.excerpt;
            return (
              <article
                key={post.id}
                onClick={() => onNavigate('article', post.slug)}
                className="cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-white transition-transform duration-200 hover:-translate-y-1 flex flex-col"
              >
                {post.featured_image && (
                  <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                    <img
                      src={post.featured_image}
                      alt={title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {new Date(post.published_at || post.created_at).toLocaleDateString(
                        lang === 'ar' ? 'ar-MA' : 'fr-FR',
                      )}
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-lg font-bold text-slate-900 leading-snug">
                    {title}
                  </h2>
                  {excerpt && <p className="mt-2 text-sm text-slate-600 line-clamp-3">{excerpt}</p>}
                  <span className="mt-4 text-xs font-semibold text-violet-700">{t.blog.readMore}</span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
