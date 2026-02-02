"use client";

import Link from "next/link";
import { APP_CONFIG } from "@/lib/app-config";
import { useRouter, usePathname } from "next/navigation";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChevronDown, User, LogOut } from "lucide-react";
import { useAuthStore } from "@/store/auth.store";

type NavbarProps = {
  username?: string;
};

export function Navbar({ username = "User" }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const logout = useAuthStore((s) => s.logout);

  const isInWorkspace = pathname?.includes("/workspace/");

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <header className="w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <NavigationMenu className="w-full max-w-none">
        <NavigationMenuList className="flex w-full items-center justify-between px-6 py-3">
          {/* LEFT: App Name + Dashboard link */}
          <NavigationMenuItem className="flex items-center gap-4">
            <Link href="/dashboard">
              <span className="font-semibold tracking-tight text-lg cursor-pointer hover:opacity-80 transition-opacity">
                {APP_CONFIG.name}
              </span>
            </Link>
            {isInWorkspace && (
              <Link
                href="/dashboard"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                ← Dashboard
              </Link>
            )}
          </NavigationMenuItem>

          {/* RIGHT: Profile dropdown */}
          <NavigationMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="flex items-center gap-2 pl-2 pr-2 hover:bg-accent"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-xs">
                      {username[0]?.toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium max-w-[120px] truncate hidden sm:inline">
                    {username}
                  </span>
                  <ChevronDown className="h-4 w-4 opacity-50" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/profile" className="flex items-center gap-2 cursor-pointer">
                    <User className="h-4 w-4" />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-destructive focus:text-destructive cursor-pointer"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </header>
  );
}
