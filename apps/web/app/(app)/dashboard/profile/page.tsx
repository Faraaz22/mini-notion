"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth.store";
import { useUserStore } from "@/store/users.store";

export default function ProfilePage() {
  const authUser = useAuthStore((s) => s.user);
  const userId = authUser?.id;

  const { users, fetchUser, updateMe, isLoading } = useUserStore();
  const rawUser = users.find(u => u.id === userId) ?? authUser;
  const user = rawUser as { id: number; email?: string; name?: string; fullName?: string; age?: number } | null | undefined;

  const [name, setName] = useState("");
  const [age, setAge] = useState<number | "">("");

  useEffect(() => {
    if (!userId) return;
    fetchUser(userId);
  }, [userId, fetchUser]);

  useEffect(() => {
    if (!user) return;
    setName(user.name ?? user.fullName ?? "");
    setAge(user.age ?? "");
  }, [user]);

  const onSave = async () => {
    await updateMe({
      name,
      age: age === "" ? undefined : Number(age),
    });
  };

  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Avatar */}
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback>
                {(user.name ?? user.fullName ?? user.email)?.[0]?.toUpperCase() ?? "?"}
              </AvatarFallback>
            </Avatar>

            <div>
              <p className="text-lg font-medium">{user.email}</p>
              <p className="text-sm text-muted-foreground">
                User ID: {user.id}
              </p>
            </div>
          </div>

          <Separator />

          {/* Editable fields */}
          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted-foreground">Name</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>

            <div>
              <label className="text-sm text-muted-foreground">Age</label>
              <Input
                type="number"
                value={age}
                onChange={(e) =>
                  setAge(e.target.value === "" ? "" : Number(e.target.value))
                }
              />
            </div>

            <div>
              <label className="text-sm text-muted-foreground">Email</label>
              <Input value={user.email} disabled />
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end">
            <Button onClick={onSave} disabled={isLoading}>
              Save changes
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
