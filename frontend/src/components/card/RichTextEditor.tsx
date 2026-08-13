import { useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Link from "@tiptap/extension-link";
import { Bold, Italic, List, ListOrdered, Link as LinkIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function RichTextEditor({
  content,
  onSave,
  editable = true,
  placeholder = "Add a more detailed description…",
}: {
  content: string | null;
  onSave: (html: string) => void;
  editable?: boolean;
  placeholder?: string;
}) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder }),
      Link.configure({ openOnClick: true, autolink: true }),
    ],
    content: content || "",
    editable,
    editorProps: {
      attributes: {
        class: "prose-sm max-w-none text-[13.5px] leading-relaxed text-foreground focus:outline-none min-h-[80px]",
      },
    },
  });

  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content || "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content]);

  if (!editor) return null;

  return (
    <div className="rounded-[var(--radius-md)] border border-border bg-surface focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
      <div className="flex items-center gap-1 border-b border-border px-2 py-1.5">
        {[
          { icon: Bold, action: () => editor.chain().focus().toggleBold().run(), active: editor.isActive("bold") },
          { icon: Italic, action: () => editor.chain().focus().toggleItalic().run(), active: editor.isActive("italic") },
          { icon: List, action: () => editor.chain().focus().toggleBulletList().run(), active: editor.isActive("bulletList") },
          { icon: ListOrdered, action: () => editor.chain().focus().toggleOrderedList().run(), active: editor.isActive("orderedList") },
          {
            icon: LinkIcon,
            action: () => {
              const url = window.prompt("Link URL");
              if (url) editor.chain().focus().setLink({ href: url }).run();
            },
            active: editor.isActive("link"),
          },
        ].map(({ icon: Icon, action, active }, i) => (
          <button
            key={i}
            type="button"
            onClick={action}
            className={cn(
              "flex size-7 items-center justify-center rounded-[var(--radius-sm)] text-muted-foreground hover:bg-surface-hover hover:text-foreground",
              active && "bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-200",
            )}
          >
            <Icon className="size-3.5" />
          </button>
        ))}
      </div>
      <div className="px-3 py-2.5">
        <EditorContent editor={editor} />
      </div>
      <div className="flex justify-end border-t border-border px-2 py-1.5">
        <button
          type="button"
          onClick={() => onSave(editor.getHTML())}
          className="rounded-[var(--radius-sm)] bg-primary px-3 py-1.5 text-[12.5px] font-medium text-primary-foreground hover:bg-primary-600"
        >
          Save
        </button>
      </div>
    </div>
  );
}
