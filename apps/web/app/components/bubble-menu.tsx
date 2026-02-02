"use client";

import { TiptapBubbleMenu, type Editor } from "@tiptap/react";
import { Bold, Italic, Strikethrough } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EditorBubbleMenu({ editor }: { editor: Editor }) {
  if (!editor) return null;

  return (
    <TiptapBubbleMenu
      className="flex gap-1 p-1 rounded-md border bg-background shadow"
    >
      <Button
        size="icon"
        variant={editor.isActive("bold") ? "secondary" : "ghost"}
        onClick={() => editor.chain().focus().toggleBold().run()}
      >
        <Bold className="h-4 w-4" />
      </Button>

      <Button
        size="icon"
        variant={editor.isActive("italic") ? "secondary" : "ghost"}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      >
        <Italic className="h-4 w-4" />
      </Button>

      <Button
        size="icon"
        variant={editor.isActive("strike") ? "secondary" : "ghost"}
        onClick={() => editor.chain().focus().toggleStrike().run()}
      >
        <Strikethrough className="h-4 w-4" />
      </Button>
    </TiptapBubbleMenu>
  );
}
