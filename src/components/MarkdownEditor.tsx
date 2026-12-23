"use client";

import { useState } from "react";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui";
import { cn } from "@/lib/utils";

type MarkdownEditorProps = {
  initialValue?: string;
  id?: string;
  invalid?: boolean;
  placeholder?: string;
  minLength?: number;
  rows?: number;
  ariaLabel?: string;
  minHeightClass?: string;
};

export function MarkdownEditor({
  initialValue = "",
  id = "question-body",
  invalid = false,
  placeholder = "Tuliskan pertanyaan menggunakan Markdown...",
  minLength = 20,
  rows = 8,
  ariaLabel = "Isi pertanyaan dalam Markdown",
  minHeightClass = "min-h-[170px] sm:min-h-[206px]",
}: MarkdownEditorProps) {
  const [content, setContent] = useState(initialValue);
  const [mode, setMode] = useState<"write" | "preview">("write");

  return (
    <div
      className={cn(
        "overflow-hidden rounded-[10px] border border-input bg-field transition-colors focus-within:border-primary focus-within:ring-[3px] focus-within:ring-primary/15",
        invalid && "border-destructive ring-[3px] ring-destructive/15"
      )}
    >
      <div className="flex h-10 items-center border-b border-border bg-muted px-2 sm:px-2.5">
        <ToggleGroup
          value={[mode]}
          onValueChange={(value) => {
            const next = value[0];
            if (next === "write" || next === "preview") setMode(next);
          }}
          spacing={1}
          className="gap-1 rounded-[8px]"
        >
          <ToggleGroupItem
            value="write"
            size="sm"
            className="h-6 min-w-0 rounded-[6px] px-2.5 text-[10px] font-medium text-muted-foreground hover:bg-card hover:text-foreground aria-pressed:bg-accent aria-pressed:text-primary"
          >
            Tulis
          </ToggleGroupItem>
          <ToggleGroupItem
            value="preview"
            size="sm"
            className="h-6 min-w-0 rounded-[6px] px-2.5 text-[10px] font-medium text-muted-foreground hover:bg-card hover:text-foreground aria-pressed:bg-accent aria-pressed:text-primary"
          >
            Pratinjau
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      <input type="hidden" name="body" value={content} />

      {mode === "write" ? (
        <textarea
          id={id}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          required
          minLength={minLength}
          maxLength={10000}
          rows={rows}
          aria-invalid={invalid || undefined}
          aria-label={ariaLabel}
          placeholder={placeholder}
          className={cn(
            "w-full resize-y bg-transparent px-3.5 py-3 text-[12px] leading-[19px] text-foreground outline-none placeholder:text-faint sm:px-4 sm:text-[14px] sm:leading-[22px]",
            minHeightClass
          )}
        />
      ) : (
        <div className={cn("px-3.5 py-3 sm:px-4", minHeightClass)}>
          {content.trim() ? (
            <MarkdownRenderer content={content} />
          ) : (
            <p className="text-[12px] text-muted-foreground sm:text-sm">
              Belum ada isi untuk ditampilkan.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
