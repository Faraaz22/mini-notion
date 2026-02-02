"use client";

import { PageHeader } from "../../../../../components/page-headers";
import { PageEmptyState } from "../../../../../components/page-empty";
import { RichTextEditor } from "../../../../../components/text-editor";
import { usePageStore } from "@/store/page.store";
import { useRouter, useParams } from "next/navigation";
import { useMemo, useEffect } from "react";
import debounce from "lodash/debounce";

export default function PageView() {
  const router = useRouter();
  const params = useParams<{ workspaceId: string; pageId: string }>();

  const workspaceId = Array.isArray(params.workspaceId)
    ? params.workspaceId[0]
    : params.workspaceId;

  const pageId = Array.isArray(params.pageId)
    ? params.pageId[0]
    : params.pageId;

  const { pages, updatePage, deletePage } = usePageStore();
  const page = pages.find((p) => p.id === pageId);

  // ✅ hooks ALWAYS run
  const debouncedSave = useMemo(
    () =>
      debounce((content: Record<string, unknown>) => {
        if (!page || !workspaceId) return;
        updatePage(page.id, { content }, workspaceId);
      }, 700),
    [page?.id, workspaceId]
  );

  useEffect(() => {
    return () => {
      debouncedSave.cancel();
    };
  }, [debouncedSave]);

  // ✅ early return AFTER hooks
  if (!page) {
    return <PageEmptyState />;
  }

  const handleDelete = async () => {
    if (!workspaceId) return;
    await deletePage(page.id, workspaceId);
    router.push(`/workspace/${workspaceId}`);
  };

  return (
    <div className="flex flex-col h-full">
      <PageHeader
        title={page.title}
        onTitleChange={(title) =>
          updatePage(page.id, { title }, workspaceId)
        }
        onDelete={handleDelete}
      />

      <div className="flex-1 overflow-y-auto">
        <RichTextEditor
          content={page.content}
          onChange={debouncedSave}
        />
      </div>
    </div>
  );
}
