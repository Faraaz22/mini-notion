import { create } from "zustand";
import { api } from "@/lib/api";

type Workspace = {
  id: string;
  name: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
  ownerId?: number;
};

type WorkspaceState = {
  workspaces: Workspace[];
  activeWorkspaceId: string | null;
  isLoading: boolean;
  error: string | null;

  fetchWorkspaces: () => Promise<void>;
  fetchWorkspace: (id: string) => Promise<Workspace>;
  createWorkspace: (name: string, description?: string) => Promise<Workspace>;

  setActiveWorkspace: (id: string) => void;
  clearError: () => void;
};

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  workspaces: [],
  activeWorkspaceId: null,
  isLoading: false,
  error: null,
  clearError: () => set({ error: null }),
  setActiveWorkspace: (id) => set({ activeWorkspaceId: id }),


  fetchWorkspaces: async () => {
    set({isLoading:true, error: null});
    try {
      const res= await api.get<Workspace[]>("/workspaces");
      set({workspaces:res.data}); 
    } catch (err:any) {
      set({
        error: err?.response?.data?.message || "Failed to fetch workspaces",
      });
    } finally{
      set({ isLoading: false });
    }
  },

  fetchWorkspace: async (id:string)=>{
set({isLoading:true, error:null})
    try {
      const res = await api.get<Workspace>(`/workspaces/${id}`);
      const existing = get().workspaces;
      const updated = existing.some(w => w.id === id)
        ? existing.map(w => (w.id === id ? res.data : w))
        : [...existing, res.data];

      set({ workspaces: updated });
      return res.data;
    } catch (err:any) {
      const message = err?.response?.data?.message || "Failed to fetch workspace";
      set({ error: message });
      throw err;
  }finally {
    set({ isLoading: false });
  }
},

createWorkspace: async (name: string, description?: string) =>{
  set({ isLoading: true, error: null });
  try {
    const res = await api.post<Workspace>("/workspaces", {
      name, 
      description,
    });
    set({
      workspaces:[...get().workspaces, res.data],
      activeWorkspaceId:res.data.id,
    })
    return res.data;
  } catch (err:any) {
    const message =
    err?.response?.data?.message || "Failed to create workspace";
  set({ error: message });
  throw err;
} finally {
  set({ isLoading: false });
}
},
}
));

