"use client";

import { ReactNode } from "react";
import { AuthProvider } from "./providers/authprovider";
export default function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      {children}
    </AuthProvider>
  );
}
