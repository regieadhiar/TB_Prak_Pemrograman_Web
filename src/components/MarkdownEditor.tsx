
"use client";

import { useState } from "react";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";

type MarkdownEditorProps = {
  initialValue?: string;
};

export function MarkdownEditor({
  initialValue = "",
}: MarkdownEditorProps) {
  const [content, setContent] = useState(initialValue);
  const [mode, setMode] = useState<"write" | "preview">("write");

  return (
    <div className="mt-1 overflow-hidden rounded border">
      <div className="flex gap-2 border-b bg-gray-50 p-2">
        <button
          type="button"
          onClick={() => setMode("write")}
          className={`rounded px-3 py-1 text-sm ${
            mode === "write"
              ? "bg-blue-600 text-white"
              : "hover:bg-gray-200"
          }`}
        >
          Tulis
        </button>

        <button
          type="button"
          onClick={() => setMode("preview")}
          className={`rounded px-3 py-1 text-sm ${
            mode === "preview"
              ? "bg-blue-600 text-white"
              : "hover:bg-gray-200"
          }`}
        >
          Preview
        </button>
      </div>

      <input type="hidden" name="body" value={content} />

      {mode === "write" ? (
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
          minLength={20}
          maxLength={10000}
          rows={8}
          aria-label="Isi pertanyaan dalam Markdown"
          className="w-full resize-y p-3 text-sm outline-none"
          placeholder="Tuliskan pertanyaan menggunakan Markdown..."
        />
      ) : (
        <div className="min-h-48 p-4">
          {content.trim() ? (
            <MarkdownRenderer content={content} />
          ) : (
            <p className="text-sm text-gray-500">
              Belum ada isi untuk ditampilkan.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
