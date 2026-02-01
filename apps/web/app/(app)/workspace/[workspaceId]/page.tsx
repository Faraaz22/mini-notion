"use client";

import { Button } from "@/components/ui/button";
import { FilePlus, FileText } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { usePageStore } from "@/store/page.store";
import Link from "next/link";

export default function WorkspaceHomePage() {
  const params = useParams<{ workspaceId: string }>();
  const workspaceId = Array.isArray(params.workspaceId) ? params.workspaceId[0] : params.workspaceId;
  const router = useRouter();
  const { pages, createPage } = usePageStore();
  // Layout already fetches pages for this workspace, so pages here are for current workspace
  const workspacePages = pages;

  const handleCreatePage = async () => {
    if (!workspaceId) return;
    const page = await createPage(workspaceId);
    router.push(`/workspace/${workspaceId}/page/${page.id}`);
  };

  if (workspacePages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-6">
        <FilePlus className="h-10 w-10 text-muted-foreground mb-4" />
        <h1 className="text-2xl font-semibold mb-2">This workspace is empty</h1>
        <p className="text-muted-foreground mb-6 max-w-md">
          Create your first page to start writing, planning, or organizing ideas.
        </p>
        <Button onClick={handleCreatePage}>Create Page</Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-2xl font-semibold mb-2">Pages</h1>
      <p className="text-muted-foreground mb-6">
        Select a page from the sidebar or open one below.
      </p>
      <ul className="space-y-2">
        {workspacePages.map((p) => (
          <li key={p.id}>
            <Link
              href={`/workspace/${workspaceId}/page/${p.id}`}
              className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
            >
              <FileText className="h-5 w-5 text-muted-foreground shrink-0" />
              <span className="font-medium truncate">{p.title || "New Page"}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Button className="mt-6" variant="outline" onClick={handleCreatePage}>
        <FilePlus className="h-4 w-4 mr-2" />
        New Page
      </Button>
    </div>
  );
}
