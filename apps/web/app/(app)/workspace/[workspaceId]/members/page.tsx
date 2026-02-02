"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  useWorkspaceStore,
  type WorkspaceMember,
} from "@/store/workspace.store";
import { useAuthStore } from "@/store/auth.store";
import { ArrowLeft, UserPlus, Trash2, Loader2, AlertTriangle } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function WorkspaceMembersPage() {
  const params = useParams<{ workspaceId: string }>();
  const workspaceId = params.workspaceId;

  const router = useRouter();
  const { workspaces, members, membersLoading, fetchMembers, inviteByEmail, removeMember, deleteWorkspace, error, clearError } =
    useWorkspaceStore();
  const currentUser = useAuthStore((s) => s.user);

  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"MEMBER" | "ADMIN">("MEMBER");
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [removeTarget, setRemoveTarget] = useState<WorkspaceMember | null>(null);
  const [deleteWorkspaceOpen, setDeleteWorkspaceOpen] = useState(false);

  const workspace = workspaces.find((w) => w.id === workspaceId);
  const currentUserRole = members.find(
    (m) => m.user.id === currentUser?.id
  )?.role;
  const canManage = currentUserRole === "OWNER" || currentUserRole === "ADMIN";
  const isOwner = currentUserRole === "OWNER";

  useEffect(() => {
    if (!workspaceId) return;
    fetchMembers(workspaceId);
  }, [workspaceId, fetchMembers]);

  const handleInvite = async () => {
    if (!email.trim()) return;
    setInviteError(null);
    clearError();
    try {
      await inviteByEmail(workspaceId, email, role);
      setEmail("");
    } catch (err: any) {
      const msg =
        err?.response?.data?.message || "Failed to invite";
      setInviteError(
        msg.toLowerCase().includes("no user")
          ? "No account found for this email. They need to sign up first."
          : msg
      );
    }
  };

  const handleRemove = async () => {
    if (!removeTarget) return;
    try {
      await removeMember(workspaceId, removeTarget.user.id);
      setRemoveTarget(null);
    } catch {
      // Error handled by store
    }
  };

  const handleDeleteWorkspace = async () => {
    try {
      await deleteWorkspace(workspaceId);
      router.push("/dashboard");
    } catch {
      // Error handled by store
    } finally {
      setDeleteWorkspaceOpen(false);
    }
  };

  if (!workspace) return null;

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Link
        href={`/workspace/${workspaceId}`}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to workspace
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>Workspace Members</CardTitle>
          <CardDescription>
            Manage who has access to {workspace.name}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Invite form - only for OWNER/ADMIN */}
          {canManage && (
            <div className="space-y-4 p-4 rounded-lg bg-muted/50">
              <h3 className="font-medium flex items-center gap-2">
                <UserPlus className="h-4 w-4" />
                Invite by email
              </h3>
              <div className="flex flex-col sm:flex-row gap-3">
                <Input
                  type="email"
                  placeholder="colleague@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setInviteError(null);
                  }}
                  className="flex-1"
                />
                <select
                  value={role}
                  onChange={(e) =>
                    setRole(e.target.value as "MEMBER" | "ADMIN")
                  }
                  className="h-10 px-3 rounded-md border bg-background text-sm"
                >
                  <option value="MEMBER">Member</option>
                  <option value="ADMIN">Admin</option>
                </select>
                <Button
                  onClick={handleInvite}
                  disabled={membersLoading || !email.trim()}
                >
                  {membersLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Invite"
                  )}
                </Button>
              </div>
              {(inviteError || error) && (
                <p className="text-sm text-destructive">
                  {inviteError || error}
                </p>
              )}
            </div>
          )}

          {/* Members list */}
          <div>
            <h3 className="font-medium mb-3">Members ({members.length})</h3>
            {membersLoading && members.length === 0 ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <ul className="space-y-2">
                {members.map((member) => (
                  <li
                    key={member.id}
                    className="flex items-center justify-between gap-4 p-3 rounded-lg hover:bg-muted/50"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar className="h-9 w-9 shrink-0">
                        <AvatarFallback>
                          {(member.user.name || member.user.email)[0]?.toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="font-medium truncate">
                          {member.user.name || member.user.email}
                        </p>
                        {member.user.name && (
                          <p className="text-sm text-muted-foreground truncate">
                            {member.user.email}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs px-2 py-1 rounded bg-muted font-medium">
                        {member.role}
                      </span>
                      {canManage &&
                        member.role !== "OWNER" &&
                        member.user.id !== currentUser?.id && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                            onClick={() => setRemoveTarget(member)}
                            title="Remove member"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Delete workspace - OWNER only */}
          {isOwner && (
            <div className="pt-6 border-t">
              <div className="p-4 rounded-lg border border-destructive/30 bg-destructive/5">
                <h3 className="font-medium text-destructive flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-4 w-4" />
                  Danger zone
                </h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Deleting this workspace will remove all pages and members. This cannot be undone.
                </p>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setDeleteWorkspaceOpen(true)}
                >
                  Delete workspace
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!removeTarget} onOpenChange={() => setRemoveTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove member</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove{" "}
              {removeTarget?.user.name || removeTarget?.user.email} from this
              workspace? They will lose access to all pages.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemove}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deleteWorkspaceOpen} onOpenChange={setDeleteWorkspaceOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete workspace</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{workspace?.name}&quot;? All pages and members will be permanently removed. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteWorkspace}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete workspace
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
