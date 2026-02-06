import React, { useCallback, useRef, useEffect } from 'react';
import { Hash, X } from 'lucide-react';
import { Note } from '@/types/note';

interface EditorProps {
  note: Note;
  onUpdateContent: (content: string) => void;
  onUpdateTitle: (title: string) => void;
  onUpdateTags: (tags: string[]) => void;
}

/**
 * Editor component - Markdown text editor with title and tags input
 * Features auto-expanding textarea and tag management
 */
export const Editor: React.FC<EditorProps> = ({
  note,
  onUpdateContent,
  onUpdateTitle,
  onUpdateTags,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const tagInputRef = useRef<HTMLInputElement>(null);

  // Focus textarea when note changes
  useEffect(() => {
    // Delay focus slightly to ensure smooth transition
    const timer = setTimeout(() => {
      textareaRef.current?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, [note.id]);

  // Handle adding a new tag
  const handleAddTag = useCallback(
    (tagValue: string) => {
      const tag = tagValue.trim().toLowerCase().replace(/^#/, '');
      if (tag && !note.tags.includes(tag)) {
        onUpdateTags([...note.tags, tag]);
      }
    },
    [note.tags, onUpdateTags]
  );

  // Handle tag input keydown (Enter to add, Backspace to remove)
  const handleTagKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      const value = e.currentTarget.value;

      if (e.key === 'Enter' && value.trim()) {
        e.preventDefault();
        handleAddTag(value);
        e.currentTarget.value = '';
      } else if (e.key === 'Backspace' && !value && note.tags.length > 0) {
        // Remove last tag if input is empty
        onUpdateTags(note.tags.slice(0, -1));
      }
    },
    [handleAddTag, note.tags, onUpdateTags]
  );

  // Remove specific tag
  const handleRemoveTag = useCallback(
    (tagToRemove: string) => {
      onUpdateTags(note.tags.filter((tag) => tag !== tagToRemove));
    },
    [note.tags, onUpdateTags]
  );

  // Handle tab key in textarea for indentation
  const handleTextareaKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const textarea = e.currentTarget;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;

        // Insert tab character
        const newContent =
          note.content.substring(0, start) + '  ' + note.content.substring(end);
        onUpdateContent(newContent);

        // Restore cursor position
        requestAnimationFrame(() => {
          textarea.selectionStart = textarea.selectionEnd = start + 2;
        });
      }
    },
    [note.content, onUpdateContent]
  );

  return (
    <div className="flex flex-col h-full bg-editor-bg">
      {/* Title Input */}
      <div className="border-b border-border px-6 py-4">
        <input
          type="text"
          value={note.title}
          onChange={(e) => onUpdateTitle(e.target.value)}
          placeholder="Untitled"
          className="w-full text-2xl font-semibold bg-transparent border-none outline-none placeholder:text-muted-foreground/50 text-foreground"
          spellCheck={false}
        />

        {/* Tags Input */}
        <div className="flex items-center flex-wrap gap-2 mt-3">
          <Hash size={14} className="text-muted-foreground" />
          {note.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-2 py-0.5 text-sm bg-accent text-accent-foreground rounded-md group"
            >
              {tag}
              <button
                onClick={() => handleRemoveTag(tag)}
                className="opacity-50 hover:opacity-100 transition-opacity"
                aria-label={`Remove tag ${tag}`}
              >
                <X size={12} />
              </button>
            </span>
          ))}
          <input
            ref={tagInputRef}
            type="text"
            placeholder={note.tags.length === 0 ? 'Add tags...' : ''}
            onKeyDown={handleTagKeyDown}
            onBlur={(e) => {
              if (e.target.value.trim()) {
                handleAddTag(e.target.value);
                e.target.value = '';
              }
            }}
            className="flex-1 min-w-[80px] text-sm bg-transparent border-none outline-none placeholder:text-muted-foreground/50"
          />
        </div>
      </div>

      {/* Markdown Editor */}
      <div className="flex-1 overflow-hidden">
        <textarea
          ref={textareaRef}
          value={note.content}
          onChange={(e) => onUpdateContent(e.target.value)}
          onKeyDown={handleTextareaKeyDown}
          placeholder="Start writing in Markdown..."
          className="editor-textarea"
          spellCheck={false}
        />
      </div>
    </div>
  );
};
