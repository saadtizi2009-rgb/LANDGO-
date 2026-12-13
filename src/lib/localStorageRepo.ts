import type { GeneratedPageRecord, SavedDesignRecord, WebsiteProject } from '../types';

const DESIGNS_KEY = 'landgo_dev_designs_v1';
const WEBSITES_KEY = 'landgo_dev_websites_v1';
const PAGES_KEY = 'landgo_dev_pages_v1';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn('Local storage write warning:', err);
    return false;
  }
}

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const localStorageRepo = {
  listDesigns(): SavedDesignRecord[] {
    return readJson<SavedDesignRecord[]>(DESIGNS_KEY, []);
  },

  saveDesign(input: {
    product_name: string;
    category: string;
    language: string;
    country: string;
    image_data_url: string;
    product_meta: Record<string, unknown>;
  }): SavedDesignRecord {
    const record: SavedDesignRecord = {
      id: makeId('local-design'),
      product_name: input.product_name,
      category: input.category,
      language: input.language,
      country: input.country,
      image_data_url: input.image_data_url,
      product_meta: input.product_meta,
      created_at: new Date().toISOString(),
    };
    const current = this.listDesigns();
    // Keep at most 12 local designs to avoid exceeding browser localStorage quota
    const next = [record, ...current].slice(0, 12);
    if (!writeJson(DESIGNS_KEY, next)) {
      // Fallback: trim older entries if storage quota is tight
      writeJson(DESIGNS_KEY, [record, ...current.slice(0, 3)]);
    }
    return record;
  },

  deleteDesign(id: string): void {
    const next = this.listDesigns().filter((d) => d.id !== id);
    writeJson(DESIGNS_KEY, next);
  },

  listWebsites(): WebsiteProject[] {
    return readJson<WebsiteProject[]>(WEBSITES_KEY, []);
  },

  listPages(): GeneratedPageRecord[] {
    return readJson<GeneratedPageRecord[]>(PAGES_KEY, []);
  },

  saveWebsiteProject(input: {
    name: string;
    description: string;
    website_content: Record<string, unknown>;
    title: string;
    slug: string;
    html_content: string;
    css_content: string;
  }): { website: WebsiteProject; page: GeneratedPageRecord } {
    const now = new Date().toISOString();
    const website: WebsiteProject = {
      id: makeId('local-site'),
      name: input.name,
      description: input.description,
      website_content: input.website_content,
      created_at: now,
      updated_at: now,
    };
    const page: GeneratedPageRecord = {
      id: makeId('local-page'),
      website_id: website.id,
      title: input.title,
      slug: input.slug,
      html_content: input.html_content,
      css_content: input.css_content,
      created_at: now,
      updated_at: now,
    };

    writeJson(WEBSITES_KEY, [website, ...this.listWebsites()]);
    writeJson(PAGES_KEY, [page, ...this.listPages()]);
    return { website, page };
  },

  updatePage(
    pageId: string,
    input: { title: string; slug: string; html_content: string; css_content: string },
  ): GeneratedPageRecord | null {
    const now = new Date().toISOString();
    const pages = this.listPages();
    let updated: GeneratedPageRecord | null = null;
    const nextPages = pages.map((p) => {
      if (p.id !== pageId) return p;
      updated = {
        ...p,
        title: input.title,
        slug: input.slug,
        html_content: input.html_content,
        css_content: input.css_content,
        updated_at: now,
      };
      return updated;
    });
    writeJson(PAGES_KEY, nextPages);

    if (updated && (updated as GeneratedPageRecord).website_id) {
      const targetWebsiteId = (updated as GeneratedPageRecord).website_id;
      const websites = this.listWebsites().map((w) =>
        w.id === targetWebsiteId ? { ...w, name: input.title, updated_at: now } : w,
      );
      writeJson(WEBSITES_KEY, websites);
    }

    return updated;
  },

  deleteWebsite(websiteId: string): void {
    writeJson(
      WEBSITES_KEY,
      this.listWebsites().filter((w) => w.id !== websiteId),
    );
    writeJson(
      PAGES_KEY,
      this.listPages().filter((p) => p.website_id !== websiteId),
    );
  },
};
