import { create } from "zustand";
import axios from "axios";
import { api } from "@/lib/api";
import { setAuthToken } from "@/lib/auth-token";

type User = {
	id: number;
	name?: string;
	fullName?: string;
	email?: string;
	age?: number;
};

type AuthState = {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isSigningUp: boolean;
  accessToken: string | null;

  signin: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  fetchMe: () => Promise<void>;
  initAuth: () => Promise<void>;
  logout: () => Promise<void>;
  setAccessToken: (token: string | null) => void;
};

export const useAuthStore = create<AuthState>((set, get) => ({
	user: null,
    isAuthenticated: false,
	isLoading: true,
    isSigningUp: false,
    accessToken: null,

    setAccessToken: (token: string | null) => {
        set({ accessToken: token });
        setAuthToken(token); // Keep in sync so api interceptor can attach it
        if (token && typeof window !== "undefined") {
            api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        } else {
            delete api.defaults.headers.common["Authorization"];
        }
    },

    fetchMe: async () => {
        try {
            const res = await api.get('/auth/me');
            set({
                user: res.data,
                isAuthenticated: true,
                isLoading: false
            });
        } catch {
            set({
                user: null,
                isAuthenticated: false,
                isLoading: false,
            });
        }
    },

    initAuth: async () => {
        const baseURL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
        try {
            const res = await axios.post(
                `${baseURL}/auth/refresh`,
                {},
                { withCredentials: true }
            );
            const accessToken = res.data.access_token;
            if (accessToken) {
                get().setAccessToken(accessToken);
                await get().fetchMe();
            } else {
                set({ user: null, isAuthenticated: false, isLoading: false });
            }
        } catch {
            set({ user: null, isAuthenticated: false, isLoading: false });
        }
    },

	signin: async (email, password) => {
		set({ isLoading: true });
        try {
            const res = await api.post("/auth/signin", { email, password });
            
            // Set access token in memory and axios header
            const accessToken = res.data.access_token;
            get().setAccessToken(accessToken);
            
            // Fetch user data
            await get().fetchMe();
            set({ isLoading: false });
        } catch (error) {
            set({ isLoading: false });
            throw error;
        }
	},

    signup: async (name, email, password) => {
        set({ isSigningUp: true });
        try {
            const res = await api.post("/auth/signup", { name, email, password });
            
            // Set access token
            const accessToken = res.data.access_token;
            get().setAccessToken(accessToken);
            
            // Fetch user data
            await get().fetchMe();
            set({ isSigningUp: false });
        } catch (error) {
            set({ isSigningUp: false });
            throw error;
        }
    },

	logout: async () => {
		try {
            await api.post("/auth/logout");
        } catch (error) {
            // Continue with logout even if API call fails
        } finally {
            get().setAccessToken(null);
            set({
                user: null,
                isAuthenticated: false
            });
        }
	},
}));