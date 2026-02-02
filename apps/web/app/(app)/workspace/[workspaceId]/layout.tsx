"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarProvider,
} from "@/components/ui/sidebar";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus, Users } from "lucide-react";
import { useParams, usePathname } from "next/navigation";
import { useWorkspaceStore } from "@/store/workspace.store";
import { useEffect } from "react";
import { usePageStore } from "@/store/page.store";
import { useRouter } from "next/navigation";
import clsx from "clsx";

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { workspaceId, pageId } = useParams<{ workspaceId: string; pageId?: string }>();
  const pathname = usePathname();
  const isMembersPage = pathname?.includes("/members");
const { fetchWorkspace, workspaces } = useWorkspaceStore();
const {fetchPages, createPage, pages} = usePageStore()
const router = useRouter();

const workspace = workspaces.find((w) => w.id === workspaceId);


  useEffect(() => {
    if (!workspaceId) return;
    fetchWorkspace(workspaceId);
    fetchPages(workspaceId)
  }, [workspaceId]);

  if (!workspace) return null;

  const handleCreatePage = async () => {
    if (!workspaceId) return;
    const page = await createPage(workspaceId);
    router.push(`/workspace/${workspaceId}/page/${page.id}`);
  };

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full">
        {/* Sidebar */}
        <Sidebar>
          <SidebarHeader className="p-4 border-b">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold truncate flex-1 min-w-0">{workspace.name}</h2>
              <Button
                size="icon"
                variant="ghost"
                onClick={handleCreatePage}
                title="New page"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <Link
              href={`/workspace/${workspaceId}/members`}
              className={clsx(
                "flex items-center gap-2 mt-3 px-2 py-1.5 rounded-md text-sm transition-colors",
                isMembersPage
                  ? "bg-muted font-medium"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Users className="h-4 w-4 shrink-0" />
              Members
            </Link>
          </SidebarHeader>

          <SidebarContent className="p-4 text-sm text-muted-foreground">
            {pages.length == 0 && (
              <p className="px-3 text-xs text-muted-foreground">
              No pages yet
            </p>
            )}
            {pages.map((page)=>(
              <Link
              key={page.id}
              href={`/workspace/${workspaceId}/page/${page.id}`}
              className={clsx(
                "block px-3 py-1.5 rounded text-sm truncate",
                pageId === page.id
                  ? "bg-muted font-medium"
                  : "hover:bg-muted"
              )}
            >
              {page.title || "New Page"}
              </Link>
            ))}
          </SidebarContent>
        </Sidebar>

        {/* Main content */}
        <main className="flex-1 flex flex-col">
          <div className="flex-1 overflow-y-auto">{children}</div>
        </main>
      </div>
    </SidebarProvider>
  );
}
