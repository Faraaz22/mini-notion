"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useRef } from "react";
import { EditorToolbar } from "./toolbar";
import { EditorBubbleMenu } from "./bubble-menu";
type Props = {
  content: any;
  onChange: (content: any) => void;
};

export function RichTextEditor({ content, onChange }: Props) {
  const hasInitialized = useRef(false);

  const editor = useEditor({
    extensions: [StarterKit],
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "prose prose-neutral max-w-none focus:outline-none px-8 py-6",
      },
    },
    onUpdate({ editor }) {
      onChange(editor.getJSON());
    },
  });

  // 🔒 Initialize content only once
  useEffect(() => {
    if (!editor || hasInitialized.current) return;

    if (content) {
      editor.commands.setContent(content);
      hasInitialized.current = true;
    }
  }, [editor]);

  if (!editor) return null;

  return (
    <div className="flex flex-col h-full">
      <EditorToolbar editor={editor} />
      <EditorBubbleMenu editor={editor} />
      <EditorContent editor={editor} className="flex-1" />
    </div>
  );
}
