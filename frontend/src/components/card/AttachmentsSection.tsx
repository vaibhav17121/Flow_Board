import { useRef } from "react";
import { File as FileIcon, Image as ImageIcon, Paperclip, Trash2, Upload } from "lucide-react";
import type { Attachment } from "@/types";
import { cn } from "@/lib/utils";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function AttachmentsSection({
  attachments,
  onUpload,
  onDelete,
  uploading,
}: {
  attachments: Attachment[];
  onUpload: (file: File) => void;
  onDelete: (attachmentId: string) => void;
  uploading?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="flex items-center gap-2 text-[13px] font-semibold text-foreground">
          <Paperclip className="size-4 text-muted-foreground" /> Attachments
        </p>
        <button
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex items-center gap-1 text-[12.5px] font-medium text-primary hover:underline disabled:opacity-50"
        >
          <Upload className="size-3.5" /> {uploading ? "Uploading…" : "Add file"}
        </button>
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onUpload(file);
            e.target.value = "";
          }}
        />
      </div>

      {attachments.length > 0 && (
        <div className="space-y-1.5">
          {attachments.map((a) => (
            <div key={a.id} className="group flex items-center gap-2.5 rounded-[var(--radius-md)] border border-border bg-surface px-3 py-2">
              <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-surface-secondary text-muted-foreground")}>
                {a.mimetype.startsWith("image/") ? <ImageIcon className="size-4" /> : <FileIcon className="size-4" />}
              </span>
              <a href={a.url} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate text-[13px] font-medium text-foreground hover:underline">
                {a.filename}
              </a>
              <span className="shrink-0 text-[11.5px] text-muted-foreground">{formatBytes(a.filesize)}</span>
              <button onClick={() => onDelete(a.id)} className="shrink-0 text-muted-foreground opacity-0 hover:text-danger-500 group-hover:opacity-100">
                <Trash2 className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
