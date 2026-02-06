import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Note } from '@/types/note';

interface PreviewProps {
  note: Note;
}

/**
 * Preview component - renders Markdown as styled HTML
 * Uses react-markdown with GitHub-flavored markdown support
 */
export const Preview: React.FC<PreviewProps> = ({ note }) => {
  return (
    <div className="h-full overflow-y-auto bg-preview-bg">
      {/* Preview Header */}
      <div className="px-6 py-4 border-b border-border">
        <h1 className="text-2xl font-semibold text-foreground">
          {note.title || 'Untitled'}
        </h1>
        {note.tags.length > 0 && (
          <div className="flex items-center gap-2 mt-2">
            {note.tags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 text-sm bg-accent text-accent-foreground rounded-md"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Markdown Content */}
      <div className="markdown-preview">
        {note.content ? (
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              // Custom component overrides for better styling
              h1: ({ children }) => (
                <h1 className="text-3xl font-bold mb-4 mt-6 first:mt-0 text-foreground">
                  {children}
                </h1>
              ),
              h2: ({ children }) => (
                <h2 className="text-2xl font-semibold mb-3 mt-5 text-foreground">
                  {children}
                </h2>
              ),
              h3: ({ children }) => (
                <h3 className="text-xl font-semibold mb-2 mt-4 text-foreground">
                  {children}
                </h3>
              ),
              a: ({ href, children }) => (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  {children}
                </a>
              ),
              code: ({ className, children, ...props }) => {
                const isInline = !className;
                if (isInline) {
                  return (
                    <code className="px-1.5 py-0.5 rounded text-sm font-mono bg-code-bg">
                      {children}
                    </code>
                  );
                }
                return (
                  <code className={className} {...props}>
                    {children}
                  </code>
                );
              },
              pre: ({ children }) => (
                <pre className="p-4 rounded-lg overflow-x-auto my-4 font-mono text-sm bg-code-bg">
                  {children}
                </pre>
              ),
              blockquote: ({ children }) => (
                <blockquote className="border-l-4 border-primary/40 pl-4 italic my-4 text-muted-foreground">
                  {children}
                </blockquote>
              ),
              ul: ({ children }) => (
                <ul className="list-disc pl-6 mb-4 space-y-1">{children}</ul>
              ),
              ol: ({ children }) => (
                <ol className="list-decimal pl-6 mb-4 space-y-1">{children}</ol>
              ),
              li: ({ children }) => (
                <li className="text-foreground/90">{children}</li>
              ),
              table: ({ children }) => (
                <div className="overflow-x-auto my-4">
                  <table className="w-full border-collapse">{children}</table>
                </div>
              ),
              th: ({ children }) => (
                <th className="border border-border px-3 py-2 text-left bg-muted font-semibold">
                  {children}
                </th>
              ),
              td: ({ children }) => (
                <td className="border border-border px-3 py-2 text-left">
                  {children}
                </td>
              ),
              hr: () => <hr className="my-6 border-border" />,
              input: ({ type, checked, ...props }) => {
                if (type === 'checkbox') {
                  return (
                    <input
                      type="checkbox"
                      checked={checked}
                      readOnly
                      className="mr-2 accent-primary"
                      {...props}
                    />
                  );
                }
                return <input type={type} {...props} />;
              },
            }}
          >
            {note.content}
          </ReactMarkdown>
        ) : (
          <p className="text-muted-foreground italic">
            Start writing to see the preview...
          </p>
        )}
      </div>
    </div>
  );
};
