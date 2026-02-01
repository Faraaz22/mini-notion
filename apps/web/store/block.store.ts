import { create } from "zustand";
import { api } from "@/lib/api";

type Block = {
  id: string;
  type: string;
  content: string;
  position: number;
};

type BlockState = {
  blocks: Block[];
  isSaving: boolean;

  fetchBlocks: (pageId: string) => Promise<void>;
  updateBlock: (id: string, content: string) => Promise<void>;
  addBlock: (pageId: string, type: string) => Promise<void>;
};

export const useBlocks = create<BlockState>((set, get) => ({
  blocks: [],
  isSaving: false,

  fetchBlocks: async (pageId: string) => {
    const res = await api.get(`/pages/${pageId}/blocks`);
    set({ blocks: res.data });
  },

  updateBlock: async (id: string, content: string) => {
    set({
      blocks: get().blocks.map((b) => (b.id === id ? { ...b, content } : b)),
    });

    await api.patch(`/blocks/${id}`, { content });
  },

  addBlock: async (pageId: string, type: string) => {
    set({ isSaving: true });
    const res = await api.post(`/pages/${pageId}/blocks`, {
      type,
      content: "",
    });
    set({
      blocks: [...get().blocks, res.data],
      isSaving: false,
    });
  },
}));