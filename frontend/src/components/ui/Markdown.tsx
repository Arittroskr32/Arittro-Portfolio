import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

/** Renders blog Markdown (GitHub flavoured). Raw HTML in the source is ignored. */
export function Markdown({ children }: { children: string }) {
  return (
    <div
      className="markdown markdown-invert markdown-lg max-w-none
        markdown-headings:text-warm-50 markdown-headings:scroll-mt-24
        markdown-h2:border-b markdown-h2:border-navy-800 markdown-h2:pb-3
        markdown-p:text-slate-300 markdown-p:leading-relaxed markdown-li:text-slate-300
        markdown-strong:text-warm-50 markdown-hr:border-navy-800
        markdown-a:text-cyan-400 markdown-a:underline-offset-4 hover:markdown-a:text-cyan-300
        markdown-blockquote:border-electric-500 markdown-blockquote:not-italic
        markdown-code:before:content-none markdown-code:after:content-none
        [&_blockquote_p]:before:content-none [&_blockquote_p]:after:content-none
        markdown-th:text-warm-50 markdown-td:text-slate-300"
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ node, href, children, ...props }) => {
            const external = /^https?:/i.test(href || '');
            return (
              <a href={href} {...props} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                {children}
              </a>
            );
          },
          // Wide tables scroll on their own instead of stretching the page.
          table: ({ node, ...props }) => (
            <div className="overflow-x-auto">
              <table {...props} />
            </div>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
