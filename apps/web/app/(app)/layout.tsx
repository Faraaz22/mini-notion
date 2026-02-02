"use client";

import { AuthGuard } from "../providers/auth-guard";
import { Navbar } from "../components/navbar";
import { useAuthStore } from "@/store/auth.store";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);

  return (
    <AuthGuard>
      <Navbar username={user?.name ?? user?.fullName ?? user?.email ?? "User"} />
      {children}
    </AuthGuard>
  );
}
