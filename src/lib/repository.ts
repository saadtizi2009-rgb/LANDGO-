import type { GeneratedPageRecord, SavedDesignRecord, WebsiteProject } from '../types';
import { authFetch } from './supabaseClient';
import { localStorageRepo } from './localStorageRepo';

export type StorageMode = 'supabase' | 'local';

export const dataRepository = {
  async listDesigns(isAuthenticated: boolean): Promise<{ mode: StorageMode; designs: SavedDesignRecord[] }> {
    if (isAuthenticated) {
      const res = await authFetch('/api/user/designs');
      if (!res.ok) throw new Error('Failed to load designs from Supabase.');
      const json = await res.json();
      return { mode: 'supabase', designs: json.designs || [] };
    }
    return { mode: 'local', designs: localStorageRepo.listDesigns() };
  },

  async saveDesign(
    isAuthenticated: boolean,
    payload: {
      product_name: string;
      category: string;
      language: string;
      country: string;
      image_data_url: string;
      product_meta: Record<string, unknown>;
    },
  ): Promise<{ mode: StorageMode; design: SavedDesignRecord }> {
    if (isAuthenticated) {
      const res = await authFetch('/api/user/designs', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save design.');
      return { mode: 'supabase', design: json.design };
    }
    return { mode: 'local', design: localStorageRepo.saveDesign(payload) };
  },

  async deleteDesign(isAuthenticated: boolean, id: string): Promise<void> {
    if (isAuthenticated) {
      const res = await authFetch(`/api/user/designs/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete design.');
      return;
    }
    localStorageRepo.deleteDesign(id);
  },

  async listWebsitesAndPages(
    isAuthenticated: boolean,
  ): Promise<{ mode: StorageMode; websites: WebsiteProject[]; pages: GeneratedPageRecord[] }> {
    if (isAuthenticated) {
      const res = await authFetch('/api/user/websites');
      if (!res.ok) throw new Error('Failed to load websites from Supabase.');
      const json = await res.json();
      return {
        mode: 'supabase',
        websites: json.websites || [],
        pages: json.pages || [],
      };
    }
    return {
      mode: 'local',
      websites: localStorageRepo.listWebsites(),
      pages: localStorageRepo.listPages(),
    };
  },

  async saveWebsiteProject(
    isAuthenticated: boolean,
    payload: {
      name: string;
      description: string;
      website_content: Record<string, unknown>;
      title: string;
      slug: string;
      html_content: string;
      css_content: string;
    },
  ): Promise<{ mode: StorageMode; website: WebsiteProject; page: GeneratedPageRecord }> {
    if (isAuthenticated) {
      const res = await authFetch('/api/user/websites', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save website project.');
      return { mode: 'supabase', website: json.website, page: json.page };
    }
    const localResult = localStorageRepo.saveWebsiteProject(payload);
    return { mode: 'local', ...localResult };
  },

  async updatePage(
    isAuthenticated: boolean,
    pageId: string,
    payload: { title: string; slug: string; html_content: string; css_content: string },
  ): Promise<{ mode: StorageMode; page: GeneratedPageRecord | null }> {
    if (isAuthenticated) {
      const res = await authFetch(`/api/user/pages/${pageId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update page.');
      return { mode: 'supabase', page: json.page };
    }
    return { mode: 'local', page: localStorageRepo.updatePage(pageId, payload) };
  },

  async deleteWebsite(isAuthenticated: boolean, websiteId: string): Promise<void> {
    if (isAuthenticated) {
      const res = await authFetch(`/api/user/websites/${websiteId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete website.');
      return;
    }
    localStorageRepo.deleteWebsite(websiteId);
  },
};
