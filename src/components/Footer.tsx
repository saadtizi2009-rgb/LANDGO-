import type { AppLanguage, AppRoute } from '../types';
import { getCopy } from '../i18n/translations';

interface FooterProps {
  lang: AppLanguage;
  onNavigate: (next: AppRoute) => void;
}

export function Footer({ lang, onNavigate }: FooterProps) {
  const t = getCopy(lang);

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1 space-y-3">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-display text-xl font-extrabold tracking-tight bg-gradient-to-r from-violet-700 to-blue-600 bg-clip-text text-transparent cursor-pointer"
            >
              LANDGO
            </button>
            <p className="text-sm leading-relaxed text-slate-600">{t.slogan}</p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-3">{t.footer.explore}</h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <button type="button" onClick={() => onNavigate('generator')} className="hover:text-violet-700 transition-colors cursor-pointer">
                  {t.nav.generator}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('website-builder')} className="hover:text-violet-700 transition-colors cursor-pointer">
                  {t.nav.websiteBuilder}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('gallery')} className="hover:text-violet-700 transition-colors cursor-pointer">
                  {t.nav.gallery}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('blog')} className="hover:text-violet-700 transition-colors cursor-pointer">
                  {t.nav.blog}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-3">{t.footer.resources}</h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <button type="button" onClick={() => onNavigate('how-it-works')} className="hover:text-violet-700 transition-colors cursor-pointer">
                  {t.footer.links.howItWorks}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('guide')} className="hover:text-violet-700 transition-colors cursor-pointer">
                  {t.footer.links.guide}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('faq')} className="hover:text-violet-700 transition-colors cursor-pointer">
                  {t.footer.links.faq}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('about')} className="hover:text-violet-700 transition-colors cursor-pointer">
                  {t.footer.links.about}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('contact')} className="hover:text-violet-700 transition-colors cursor-pointer">
                  {t.footer.links.contact}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-3">{t.footer.legal}</h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <button type="button" onClick={() => onNavigate('privacy')} className="hover:text-violet-700 transition-colors cursor-pointer">
                  {t.footer.links.privacy}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('terms')} className="hover:text-violet-700 transition-colors cursor-pointer">
                  {t.footer.links.terms}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('cookies')} className="hover:text-violet-700 transition-colors cursor-pointer">
                  {t.footer.links.cookies}
                </button>
              </li>
              <li className="pt-1 text-xs text-slate-400">
                <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="hover:text-slate-600">
                  sitemap.xml
                </a>
                <span className="mx-1.5">·</span>
                <a href="/robots.txt" target="_blank" rel="noreferrer" className="hover:text-slate-600">
                  robots.txt
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-slate-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {t.footer.rights}</p>
          <p>AR / FR · 9:16 Vertical AI Studio</p>
        </div>
      </div>
    </footer>
  );
}
