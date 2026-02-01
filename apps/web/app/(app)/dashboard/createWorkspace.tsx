"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useWorkspaceStore } from "@/store/workspace.store";


type Props = {
    open: boolean,
    onOpenChange:(open:boolean) =>void;
}

export function CreateWorkspaceDialog({open, onOpenChange}:Props){
const createWorkspace = useWorkspaceStore((s) => s.createWorkspace);
  const isLoading = useWorkspaceStore((s) => s.isLoading);
  const error = useWorkspaceStore((s) => s.error);

  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [localErr, setlocalErr] = useState<string | null>(null);
  const handleSubmit = async () => {

      await createWorkspace(name.trim(), desc.trim() || undefined);
      setName("");
      setDesc("");
      setlocalErr(null);
      onOpenChange(false);
    
  };


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Workspace</DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
          <div>
            <label className="text-sm font-medium">Workspace Name</label>
            <Input value={name}
            onChange={(e)=>{
                setName(e.target.value);
                setlocalErr(null);
            }}
            placeholder="Your Workspace Name " required></Input>      
</div>
<div>
            <label className="text-sm font-medium">Description</label>
            <Textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Workspace Description"
            />
          </div>
          {(localErr || error) && (
            <p className="text-sm text-destructive">
              {localErr || error}
            </p>
          )}
</div>
<DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? "Creating..." : "Create"}
          </Button>
        </DialogFooter>
        </DialogContent>
    </Dialog>
  )
}

