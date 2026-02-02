"use client";

import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

type Props = {
  title: string;
  onTitleChange: (title: string) => void;
  onDelete: () => void;
};

export function PageHeader({ title, onTitleChange, onDelete }: Props) {
  const [edit, setEdit] = useState(false);
  const [value, setValue] = useState(title);

  useEffect(() => {
    setValue(title);
  }, [title]);

  const save = () => {
    if (value.trim()) {
      onTitleChange(value);
    }
    setEdit(false);
  };

  return (
    <div className="flex items-center justify-between px-8 py-6 border-b">
      {edit ? (
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={save}
          onKeyDown={(e) => e.key === "Enter" && save()}
          className="text-3xl font-semibold bg-transparent outline-none border-b"
        />
      ) : (
        <h1
          className="text-3xl font-semibold cursor-pointer"
          onClick={() => setEdit(true)}
        >
          {title || "New Page"}
        </h1>
      )}

      <div className="flex gap-2">
        <Button size="icon" variant="ghost" onClick={() => setEdit(true)}>
          <Pencil className="h-4 w-4" />
        </Button>

        {/* DELETE CONFIRMATION */}
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button size="icon" variant="ghost">
              <Trash2 className="h-4 w-4 text-red-500" />
            </Button>
          </AlertDialogTrigger>

          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this page?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This page will be permanently deleted.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-red-600 hover:bg-red-700"
                onClick={onDelete}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
