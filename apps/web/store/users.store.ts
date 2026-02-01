import { create } from "zustand";
import { api } from "@/lib/api";

export type User = {
  id: number;
  email: string;
  name?: string;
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

      const users = get().users;
      const updated = users.some(u => u.id === id)
        ? users.map(u => (u.id === id ? res.data : u))
        : [...users, res.data];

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

  // PATCH /users/me
  updateMe: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.patch<User>("/users/me", data);
      set({ currentUser: res.data });

      // keep list in sync if needed
      const users = get().users.map(u =>
        u.id === res.data.id ? res.data : u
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
