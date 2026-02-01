
import { create } from "zustand";
import { api } from "@/lib/api";

type Page = {
  id: string;
  title: string;
  workspaceId:string;
  content: Record<string, any>;
  version: number;
  updatedAt: string;
};

type PageState = {
  pages: Page[];
  isLoading: boolean;
  activePageId: string | null;
  error: string | null;

  fetchPages: (workspaceId: string) => Promise<void>;
  createPage: (workspaceId: string) => Promise<Page>;
  updatePage: (id: string, data: Partial<Page>, workspaceId: string) => Promise<void>;
  deletePage: (id: string, workspaceId: string) => Promise<void>;

  setActivePage: (id: string) => void;
  clearError: () => void;
};

export const usePageStore = create<PageState>((set, get) => ({
  pages: [],
  isLoading: false,
  activePageId: null,
  error:null,

clearError:() =>set({error:null}),
setActivePage:(id) =>set({activePageId:id}),

  fetchPages: async (workspaceId: string) => {
    set({ isLoading: true });
    const res = await api.get(`/workspaces/${workspaceId}/pages`);
    set({ pages: res.data, isLoading: false });
  },
createPage: async (workspaceId) => {
  set({ isLoading: true });
  try {
    const res = await api.post<Page>(`/workspaces/${workspaceId}/pages`, {
      title: "New Page",
     
    });
    set({
      pages: [...get().pages, res.data],
      activePageId: res.data.id,
    });
    return res.data;
  } catch (err: any) {
    set({
      error: err?.response?.data?.message || "Failed to create page",
    });
    throw err;
  } finally {
    set({ isLoading: false });
  }
},
updatePage: async (id, data, workspaceId) => {
  await api.patch(`/workspaces/${workspaceId}/pages/${id}`, data);
  set({
    pages: get().pages.map((p) =>
      p.id === id ? { ...p, ...data } : p
    ),
  });
},
deletePage: async (id, workspaceId) => {
  await api.delete(`/workspaces/${workspaceId}/pages/${id}`);
  set({
    pages: get().pages.filter((p) => p.id !== id),
    activePageId: get().activePageId === id ? null : get().activePageId,
  });
},
}));