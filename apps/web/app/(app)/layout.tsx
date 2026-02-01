"use client";

import Providers from "../providers";
import { AuthGuard } from "../providers/auth-guard";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <AuthGuard>{children}</AuthGuard>;
}
