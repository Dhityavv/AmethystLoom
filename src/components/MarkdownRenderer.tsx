import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <div className="prose prose-invert max-w-none prose-headings:text-slate-50 prose-p:text-slate-300 prose-a:text-purple-400 hover:prose-a:text-purple-300 prose-strong:text-slate-100 prose-code:rounded prose-code:bg-[#1c1730] prose-code:px-1.5 prose-code:py-0.5 prose-code:text-purple-200 prose-pre:border prose-pre:border-[#27203f] prose-pre:bg-[#0b0914] prose-blockquote:border-purple-500">
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
