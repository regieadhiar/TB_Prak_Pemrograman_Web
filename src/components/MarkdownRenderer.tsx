
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

import "highlight.js/styles/github.css";

export function MarkdownRenderer({ content }: { content: string }) {
  return (
    <div
      className="
        max-w-none text-sm leading-7 text-gray-800
        [&_h1]:mb-3 [&_h1]:mt-5 [&_h1]:text-2xl [&_h1]:font-bold
        [&_h2]:mb-3 [&_h2]:mt-5 [&_h2]:text-xl [&_h2]:font-bold
        [&_h3]:mb-2 [&_h3]:mt-4 [&_h3]:text-lg [&_h3]:font-semibold
        [&_p]:mb-3
        [&_strong]:font-bold
        [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-6
        [&_ol]:mb-3 [&_ol]:list-decimal [&_ol]:pl-6
        [&_li]:mb-1
        [&_a]:text-blue-600 [&_a]:underline
        [&_blockquote]:my-3 [&_blockquote]:border-l-4
        [&_blockquote]:border-gray-300 [&_blockquote]:pl-4
        [&_blockquote]:text-gray-600
        [&_pre]:my-4 [&_pre]:overflow-x-auto
        [&_pre]:rounded-lg [&_pre]:bg-gray-100
        [&_pre]:p-4
        [&_pre_code]:text-sm
        [&_code:not(pre_code)]:rounded
        [&_code:not(pre_code)]:bg-gray-100
        [&_code:not(pre_code)]:px-1
        [&_code:not(pre_code)]:py-0.5
        [&_hr]:my-4 [&_hr]:border-gray-300
        [&_table]:my-4 [&_table]:w-full
        [&_table]:border-collapse
        [&_th]:border [&_th]:bg-gray-100
        [&_th]:p-2 [&_th]:text-left
        [&_td]:border [&_td]:p-2
      "
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
