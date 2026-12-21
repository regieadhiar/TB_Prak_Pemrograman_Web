import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { cn } from "@/lib/utils";

import "highlight.js/styles/github.css";

export function MarkdownRenderer({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        `
        max-w-none text-[12.5px] leading-[20px] break-words text-[#334155] sm:text-[14px] sm:leading-[22px]
        [&_h1]:mt-5 [&_h1]:mb-3 [&_h1]:text-xl [&_h1]:font-bold [&_h1]:text-foreground
        [&_h2]:mt-5 [&_h2]:mb-2.5 [&_h2]:text-[17px] [&_h2]:font-bold [&_h2]:text-foreground
        [&_h3]:mt-4 [&_h3]:mb-2 [&_h3]:text-[15px] [&_h3]:font-semibold [&_h3]:text-foreground
        [&_p]:mb-3 [&_p:last-child]:mb-0
        [&_strong]:font-semibold [&_strong]:text-foreground
        [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-5
        [&_ol]:mb-3 [&_ol]:list-decimal [&_ol]:pl-5
        [&_li]:mb-1
        [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2
        [&_blockquote]:my-3 [&_blockquote]:border-l-[3px] [&_blockquote]:border-brand-border [&_blockquote]:pl-3.5 [&_blockquote]:text-muted-foreground
        [&_pre]:my-3.5 [&_pre]:overflow-x-auto [&_pre]:rounded-[10px] [&_pre]:bg-[#0f172a] [&_pre]:p-3.5 [&_pre]:text-[#e2e8f0]
        [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-[11.5px] [&_pre_code]:leading-[18px] sm:[&_pre_code]:text-[12.5px]
        [&_code:not(pre_code)]:rounded-[5px] [&_code:not(pre_code)]:bg-[#f1f5f9] [&_code:not(pre_code)]:px-1.5 [&_code:not(pre_code)]:py-0.5 [&_code:not(pre_code)]:text-[12px]
        [&_hr]:my-4 [&_hr]:border-border
        [&_table]:my-4 [&_table]:w-full [&_table]:border-collapse [&_table]:text-[12px]
        [&_th]:border [&_th]:border-border [&_th]:bg-muted [&_th]:p-2 [&_th]:text-left [&_th]:font-semibold
        [&_td]:border [&_td]:border-border [&_td]:p-2
        `,
        className
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
