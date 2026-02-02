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

export type WorkspaceMember = {
  id: string;
  role: "OWNER" | "ADMIN" | "MEMBER";
  joinedAt: string;
  user: { id: number; email: string; name?: string };
};

type WorkspaceState = {
  workspaces: Workspace[];
  activeWorkspaceId: string | null;
  members: WorkspaceMember[];
  membersLoading: boolean;
  isLoading: boolean;
  error: string | null;

  fetchWorkspaces: () => Promise<void>;
  fetchWorkspace: (id: string) => Promise<Workspace>;
  createWorkspace: (name: string, description?: string) => Promise<Workspace>;
  fetchMembers: (workspaceId: string) => Promise<WorkspaceMember[]>;
  inviteByEmail: (
    workspaceId: string,
    email: string,
    role?: "MEMBER" | "ADMIN"
  ) => Promise<WorkspaceMember>;
  removeMember: (
    workspaceId: string,
    userId: number
  ) => Promise<void>;
  deleteWorkspace: (workspaceId: string) => Promise<void>;

  setActiveWorkspace: (id: string) => void;
  clearError: () => void;
};

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  workspaces: [],
  activeWorkspaceId: null,
  members: [],
  membersLoading: false,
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

  fetchMembers: async (workspaceId: string) => {
    set({ membersLoading: true });
    try {
      const res = await api.get<WorkspaceMember[]>(`/workspaces/${workspaceId}/members`);
      set({ members: res.data });
      return res.data;
    } catch (err: any) {
      const message = err?.response?.data?.message || "Failed to fetch members";
      set({ error: message });
      throw err;
    } finally {
      set({ membersLoading: false });
    }
  },

  inviteByEmail: async (workspaceId: string, email: string, role?: "MEMBER" | "ADMIN") => {
    set({ membersLoading: true, error: null });
    try {
      const res = await api.post<WorkspaceMember>(`/workspaces/${workspaceId}/members/invite`, {
        email: email.trim().toLowerCase(),
        role: role ?? "MEMBER",
      });
      set({ members: [...get().members, res.data] });
      return res.data;
    } catch (err: any) {
      const message = err?.response?.data?.message || "Failed to invite user";
      set({ error: message });
      throw err;
    } finally {
      set({ membersLoading: false });
    }
  },

  removeMember: async (workspaceId: string, userId: number) => {
    set({ membersLoading: true, error: null });
    try {
      await api.delete(`/workspaces/${workspaceId}/members/${userId}`);
      set({ members: get().members.filter((m) => m.user.id !== userId) });
    } catch (err: any) {
      const message = err?.response?.data?.message || "Failed to remove member";
      set({ error: message });
      throw err;
    } finally {
      set({ membersLoading: false });
    }
  },

  deleteWorkspace: async (workspaceId: string) => {
    set({ isLoading: true, error: null });
    try {
      await api.delete(`/workspaces/${workspaceId}`);
      set({ workspaces: get().workspaces.filter((w) => w.id !== workspaceId) });
    } catch (err: any) {
      const message = err?.response?.data?.message || "Failed to delete workspace";
      set({ error: message });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },
}
));

