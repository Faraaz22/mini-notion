import { create } from "zustand";
import { api } from "@/lib/api";

export type User = {
  id: number;
  email: string;
  name?: string;
  fullName?: string; // API returns fullName
  age?: number;
  username?: string;
  createdAt?: string;
  updatedAt?: string;
};

type UserState = {
  users: User[];
  currentUser: User | null;
  isLoading: boolean;
  error: string | null;

  fetchUsers: () => Promise<void>;
  fetchUser: (id: number) => Promise<User>;
  updateMe: (data: Partial<User>) => Promise<User>;
  deleteUser: (id: number) => Promise<void>;

  clearError: () => void;
};

export const useUserStore = create<UserState>((set, get) => ({
  users: [],
  currentUser: null,
  isLoading: false,
  error: null,

  clearError: () => set({ error: null }),

  // GET /users/list
  fetchUsers: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.get<User[]>("/users/list");
      set({ users: res.data });
    } catch (err: any) {
      set({
        error: err?.response?.data?.message || "Failed to fetch users",
      });
    } finally {
      set({ isLoading: false });
    }
  },

  // GET /users/list/:id
  fetchUser: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.get<User>(`/users/list/${id}`);

      const normalized = { ...res.data, name: (res.data as User).fullName ?? (res.data as User).name };
      const users = get().users;
      const updated = users.some(u => u.id === id)
        ? users.map(u => (u.id === id ? normalized : u))
        : [...users, normalized];

      set({ users: updated });
      return res.data;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "Failed to fetch user";
      set({ error: message });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  // PATCH /users/me - API expects fullName, not name
  updateMe: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const payload = { ...data } as Record<string, unknown>;
      if (payload.name !== undefined) {
        payload.fullName = payload.name;
        delete payload.name;
      }
      const res = await api.patch<User>("/users/me", payload);
      set({ currentUser: res.data });

      // keep list in sync if needed
      const normalized = { ...res.data, name: (res.data as User).fullName ?? (res.data as User).name };
      const users = get().users.map(u =>
        u.id === res.data.id ? normalized : u
      );
      set({ users });

      return res.data;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "Failed to update user";
      set({ error: message });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  // DELETE /users/:id
  deleteUser: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      await api.delete(`/users/${id}`);
      set({
        users: get().users.filter(u => u.id !== id),
      });
    } catch (err: any) {
      set({
        error: err?.response?.data?.message || "Failed to delete user",
      });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },
}));
