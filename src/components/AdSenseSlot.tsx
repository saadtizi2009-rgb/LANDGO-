import { useEffect } from 'react';
import type { PublicSiteSettings } from '../types';

interface AdSenseSlotProps {
  settings: PublicSiteSettings | null;
  placement: 'homepage' | 'blog' | 'article' | 'educational';
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * Renders configurable Google AdSense units ONLY on content/educational/blog pages
 * when enabled by an administrator and never near generation or download buttons.
 */
export function AdSenseSlot({ settings, placement, className = '' }: AdSenseSlotProps) {
  const pubId = settings?.adsense_publisher_id?.trim();
  const enabled = Boolean(settings?.adsense_enabled && pubId);
  const slotId = settings?.adsense_slots?.[placement]?.trim();

  useEffect(() => {
    if (!enabled || !pubId || !slotId) return;

    const existingScript = document.querySelector(`script[data-adsense-pub="${pubId}"]`);
    if (!existingScript) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(pubId)}`;
      script.crossOrigin = 'anonymous';
      script.setAttribute('data-adsense-pub', pubId);
      document.head.appendChild(script);
    }

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore AdSense push timing errors in preview
    }
  }, [enabled, pubId, slotId]);

  if (!enabled || !pubId || !slotId) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      className={`my-8 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-center ${className}`}
    >
      <p className="mb-2 text-[11px] font-medium text-slate-400">Advertisement</p>
      <ins
        className="adsbygoogle block min-h-[90px]"
        style={{ display: 'block' }}
        data-ad-client={pubId}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
