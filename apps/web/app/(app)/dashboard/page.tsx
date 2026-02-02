"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useWorkspaceStore } from "@/store/workspace.store";
import { CreateWorkspaceDialog } from "./createWorkspace";
import {
  LayoutDashboard,
  Plus,
  Settings,
  FolderKanban,
  Sparkles,
} from "lucide-react";

export default function DashboardPage() {
  const { workspaces, isLoading, fetchWorkspaces } = useWorkspaceStore();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchWorkspaces();
  }, [fetchWorkspaces]);

  const filteredWorkspaces = workspaces.filter((ws) =>
    ws.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-[calc(100vh-60px)] bg-gradient-to-b from-muted/30 to-background">
      <div className="max-w-5xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-primary/10">
              <LayoutDashboard className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">
              Your Workspaces
            </h1>
          </div>
          <p className="text-muted-foreground">
            Organize your pages and collaborate with your team
          </p>
        </div>

        {/* Actions bar */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          {workspaces.length > 0 && (
            <div className="relative flex-1 max-w-sm">
              <input
                type="text"
                placeholder="Search workspaces..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-10 pl-10 pr-4 rounded-lg border bg-background text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <FolderKanban className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
          )}
          <Button
            onClick={() => setOpen(true)}
            className="shrink-0 gap-2"
          >
            <Plus className="h-4 w-4" />
            Create Workspace
          </Button>
        </div>

        <CreateWorkspaceDialog open={open} onOpenChange={setOpen} />

        {/* Loading State */}
        {isLoading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card
                key={i}
                className="animate-pulse overflow-hidden border-0 bg-muted/50"
              >
                <CardContent className="p-0">
                  <div className="h-32 bg-muted" />
                  <div className="p-4 space-y-2">
                    <div className="h-5 w-3/4 rounded bg-muted" />
                    <div className="h-4 w-full rounded bg-muted" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && workspaces.length === 0 && (
          <Card className="border-dashed border-2 overflow-hidden">
            <CardContent className="flex flex-col items-center justify-center py-20 px-8 text-center">
              <div className="p-4 rounded-full bg-primary/10 mb-6">
                <Sparkles className="h-12 w-12 text-primary" />
              </div>
              <h2 className="text-xl font-semibold mb-2">No workspaces yet</h2>
              <p className="text-muted-foreground max-w-sm mb-8">
                Create your first workspace to organize pages and invite
                collaborators. It only takes a moment.
              </p>
              <Button onClick={() => setOpen(true)} size="lg" className="gap-2">
                <Plus className="h-4 w-4" />
                Create your first workspace
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Workspaces Grid */}
        {!isLoading && filteredWorkspaces.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredWorkspaces.map((ws) => (
              <Card
                key={ws.id}
                className="group overflow-hidden transition-all hover:shadow-lg hover:border-primary/20"
              >
                <Link href={`/workspace/${ws.id}`} className="block">
                  <div className="h-2 bg-gradient-to-r from-primary/20 via-primary/10 to-transparent" />
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-lg truncate group-hover:text-primary transition-colors">
                          {ws.name}
                        </h3>
                        {ws.description && (
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {ws.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Link>
                <div className="px-5 pb-4 flex gap-2">
                  <Button variant="outline" size="sm" asChild>
                    <Link
                      href={`/workspace/${ws.id}/members`}
                      onClick={(e) => e.stopPropagation()}
                      className="gap-1.5"
                    >
                      <Settings className="h-4 w-4" />
                      Members
                    </Link>
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* No search results */}
        {!isLoading &&
          workspaces.length > 0 &&
          filteredWorkspaces.length === 0 && (
            <div className="text-center py-16">
              <p className="text-muted-foreground">
                No workspaces match &quot;{search}&quot;
              </p>
            </div>
          )}
      </div>
    </div>
  );
}
