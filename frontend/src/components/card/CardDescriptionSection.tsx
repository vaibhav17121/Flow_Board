import { useState } from "react";
import { AlignLeft } from "lucide-react";
import { RichTextEditor } from "@/components/card/RichTextEditor";

export function CardDescriptionSection({
  description,
  onSave,
}: {
  description: string | null;
  onSave: (html: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const isEmpty = !description || description === "<p></p>";

  return (
    <div>
      <div className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-foreground">
        <AlignLeft className="size-4 text-muted-foreground" />
        Description
      </div>
      {editing || isEmpty ? (
        <RichTextEditor
          content={description}
          onSave={(html) => {
            onSave(html);
            setEditing(false);
          }}
        />
      ) : (
        <button
          onClick={() => setEditing(true)}
          className="prose-sm w-full rounded-[var(--radius-md)] border border-transparent bg-surface-secondary px-3 py-2.5 text-left transition-colors hover:border-border"
          dangerouslySetInnerHTML={{ __html: description! }}
        />
      )}
    </div>
  );
}
