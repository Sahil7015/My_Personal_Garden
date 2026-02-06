import React, { useMemo } from 'react';
import { Plus, Search, FileText, Trash2 } from 'lucide-react';
import { Note } from '@/types/note';
import { useDebounce } from '@/hooks/useDebounce';
import { cn } from '@/lib/utils';

interface SidebarProps {
  notes: Note[];
  activeNoteId: string | null;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSelectNote: (id: string) => void;
  onCreateNote: () => void;
  onDeleteNote: (id: string) => void;
}

/**
 * Sidebar component - displays notes list with search functionality
 * Features debounced search, note preview, and delete actions
 */
export const Sidebar: React.FC<SidebarProps> = ({
  notes,
  activeNoteId,
  searchQuery,
  onSearchChange,
  onSelectNote,
  onCreateNote,
  onDeleteNote,
}) => {
  // Debounce search query for performance
  const debouncedSearch = useDebounce(searchQuery, 300);

  // Filter notes by search query (title or tags)
  const filteredNotes = useMemo(() => {
    if (!debouncedSearch.trim()) return notes;
    
    const query = debouncedSearch.toLowerCase();
    return notes.filter(
      (note) =>
        note.title.toLowerCase().includes(query) ||
        note.tags.some((tag) => tag.toLowerCase().includes(query)) ||
        note.content.toLowerCase().includes(query)
    );
  }, [notes, debouncedSearch]);

  // Sort by most recently updated
  const sortedNotes = useMemo(
    () => [...filteredNotes].sort((a, b) => b.updatedAt - a.updatedAt),
    [filteredNotes]
  );

  // Format relative time (e.g., "2 hours ago")
  const formatRelativeTime = (timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return new Date(timestamp).toLocaleDateString();
  };

  // Extract first line of content for preview
  const getPreview = (content: string): string => {
    const stripped = content.replace(/^#+ /gm, '').replace(/[*_`~]/g, '');
    const firstLine = stripped.split('\n').find((line) => line.trim()) || '';
    return firstLine.slice(0, 60) + (firstLine.length > 60 ? '...' : '');
  };

  return (
    <aside className="flex flex-col h-full bg-sidebar-bg border-r border-border">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-lg font-semibold text-foreground">Notes</h1>
          <button
            onClick={onCreateNote}
            className="p-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-soft"
            aria-label="Create new note"
          >
            <Plus size={18} />
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search notes..."
            className="w-full pl-9 pr-4 py-2 text-sm bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {/* Notes List */}
      <div className="flex-1 overflow-y-auto p-2">
        {sortedNotes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-center">
            <FileText size={32} className="text-muted-foreground/40 mb-2" />
            <p className="text-sm text-muted-foreground">
              {searchQuery ? 'No notes found' : 'No notes yet'}
            </p>
            {!searchQuery && (
              <button
                onClick={onCreateNote}
                className="mt-2 text-sm text-primary hover:underline"
              >
                Create your first note
              </button>
            )}
          </div>
        ) : (
          <ul className="space-y-1">
            {sortedNotes.map((note) => (
              <li key={note.id} className="group note-item">
                <button
                  onClick={() => onSelectNote(note.id)}
                  className={cn(
                    'w-full text-left p-3 rounded-lg transition-all',
                    'hover:bg-sidebar-hover',
                    activeNoteId === note.id
                      ? 'bg-sidebar-active border-l-2 border-primary'
                      : 'border-l-2 border-transparent'
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-sm text-foreground truncate">
                        {note.title || 'Untitled'}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">
                        {getPreview(note.content)}
                      </p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-xs text-muted-foreground">
                          {formatRelativeTime(note.updatedAt)}
                        </span>
                        {note.tags.length > 0 && (
                          <div className="flex gap-1">
                            {note.tags.slice(0, 2).map((tag) => (
                              <span
                                key={tag}
                                className="px-1.5 py-0.5 text-xs bg-accent text-accent-foreground rounded"
                              >
                                {tag}
                              </span>
                            ))}
                            {note.tags.length > 2 && (
                              <span className="text-xs text-muted-foreground">
                                +{note.tags.length - 2}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Delete button - appears on hover */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteNote(note.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded hover:bg-destructive/10 hover:text-destructive transition-all"
                      aria-label="Delete note"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-border">
        <p className="text-xs text-muted-foreground text-center">
          {notes.length} {notes.length === 1 ? 'note' : 'notes'}
        </p>
      </div>
    </aside>
  );
};
