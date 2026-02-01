"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useWorkspaceStore } from "@/store/workspace.store";
import { CreateWorkspaceDialog } from "./createWorkspace";


export default function DashboardPage() {
const {workspaces, isLoading, fetchWorkspaces, createWorkspace} = useWorkspaceStore();
const [open, setOpen] = useState(false)  

  useEffect(()=>{
    fetchWorkspaces();
  }, [fetchWorkspaces])

  return (
    <div className="p-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Your Workspaces</h1>
        <Button onClick={() =>setOpen(true) }>Create Workspace</Button>
      </div>

      <CreateWorkspaceDialog open={open} onOpenChange={setOpen} />
      {/* Loading State */}
      {isLoading && (
        <div className="grid grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6 h-20 bg-muted rounded-xl" />
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && workspaces.length === 0 && (
        <div className="text-center py-20">
          <p className="text-xl font-semibold mb-2">No workspaces yet</p>
          <p className="text-muted-foreground mb-4">Create your first workspace to get started</p>
          <Button
          onClick={()=> setOpen(true)}>Create Workspace</Button>
        </div>
      )}
            <CreateWorkspaceDialog open={open} onOpenChange={setOpen} />


      {/* Workspaces Grid */}
      {!isLoading && workspaces.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          {workspaces.map((ws) => (
            <Link key={ws.id} href={`/workspace/${ws.id}`}>
              <Card className="hover:bg-muted cursor-pointer transition">
                <CardContent className="p-6 text-lg font-medium">
                  {ws.name}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
