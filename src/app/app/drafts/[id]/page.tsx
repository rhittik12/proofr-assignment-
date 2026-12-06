import { notFound } from "next/navigation";
import { DraftEditor } from "./draft-editor";
import { getDraft } from "@/lib/outreach/repository";
import { getProfile } from "@/lib/profile/repository";

export default async function DraftEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const draft = getDraft(id);
  if (!draft) notFound();
  return <DraftEditor key={id} id={id} initialDraft={draft} initialProfile={getProfile()} />;
}
