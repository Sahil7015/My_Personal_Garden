import React, { useState, useCallback, useEffect } from 'react';
import { nanoid } from 'nanoid';
import {
  Menu,
  PanelLeft,
  Copy,
  Check,
  Eye,
  Edit3,
  Columns,
} from 'lucide-react';
import { Note, createNewNote, WELCOME_NOTE_CONTENT } from '@/types/note';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { Sidebar } from '@/components/Sidebar';
import { Editor } from '@/components/Editor';
import { Preview } from '@/components/Preview';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type ViewMode = 'split' | 'edit' | 'preview';

/**
 * Main Index page - Personal Knowledge Base application
 * Manages notes state, view modes, and orchestrates child components
 */
const Index: React.FC = () => {
  // Persist notes to localStorage (structured for easy backend swap)
  const [notes, setNotes] = useLocalStorage<Note[]>('kb-notes', []);
  const [activeNoteId, setActiveNoteId] = useLocalStorage<string | null>(
    'kb-active-note',
    null
  );

  // UI state
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [isCopied, setIsCopied] = useState(false);

  // Get the active note
  const activeNote = notes.find((n) => n.id === activeNoteId) || null;

  // Initialize with welcome note if no notes exist
  useEffect(() => {
    if (notes.length === 0) {
      const welcomeNote: Note = {
        id: nanoid(),
        title: 'Welcome to Your Knowledge Base',
        content: WELCOME_NOTE_CONTENT,
        tags: ['getting-started', 'markdown'],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setNotes([welcomeNote]);
      setActiveNoteId(welcomeNote.id);
    }
  }, [notes.length, setNotes, setActiveNoteId]);

  // Create a new note
  const handleCreateNote = useCallback(() => {
    const newNote = createNewNote(nanoid());
    setNotes((prev) => [newNote, ...prev]);
    setActiveNoteId(newNote.id);
    setSearchQuery(''); // Clear search when creating new note
  }, [setNotes, setActiveNoteId]);

  // Delete a note with confirmation
  const handleDeleteNote = useCallback(
    (id: string) => {
      const noteToDelete = notes.find((n) => n.id === id);
      if (!noteToDelete) return;

      // Remove the note
      setNotes((prev) => prev.filter((n) => n.id !== id));

      // If deleted note was active, select another note
      if (activeNoteId === id) {
        const remainingNotes = notes.filter((n) => n.id !== id);
        setActiveNoteId(remainingNotes.length > 0 ? remainingNotes[0].id : null);
      }

      // Show confirmation toast
      toast({
        title: 'Note deleted',
        description: `"${noteToDelete.title || 'Untitled'}" has been removed.`,
      });
    },
    [notes, activeNoteId, setNotes, setActiveNoteId]
  );

  // Update note content (auto-saves via useLocalStorage)
  const handleUpdateContent = useCallback(
    (content: string) => {
      if (!activeNoteId) return;
      setNotes((prev) =>
        prev.map((note) =>
          note.id === activeNoteId
            ? { ...note, content, updatedAt: Date.now() }
            : note
        )
      );
    },
    [activeNoteId, setNotes]
  );

  // Update note title
  const handleUpdateTitle = useCallback(
    (title: string) => {
      if (!activeNoteId) return;
      setNotes((prev) =>
        prev.map((note) =>
          note.id === activeNoteId
            ? { ...note, title, updatedAt: Date.now() }
            : note
        )
      );
    },
    [activeNoteId, setNotes]
  );

  // Update note tags
  const handleUpdateTags = useCallback(
    (tags: string[]) => {
      if (!activeNoteId) return;
      setNotes((prev) =>
        prev.map((note) =>
          note.id === activeNoteId
            ? { ...note, tags, updatedAt: Date.now() }
            : note
        )
      );
    },
    [activeNoteId, setNotes]
  );

  // Copy markdown to clipboard
  const handleCopyMarkdown = useCallback(async () => {
    if (!activeNote) return;

    try {
      await navigator.clipboard.writeText(activeNote.content);
      setIsCopied(true);
      toast({
        title: 'Copied to clipboard',
        description: 'Markdown content has been copied.',
      });
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      toast({
        title: 'Failed to copy',
        description: 'Could not copy to clipboard.',
        variant: 'destructive',
      });
    }
  }, [activeNote]);

  // View mode icons
  const viewModeButtons = [
    { mode: 'edit' as ViewMode, icon: Edit3, label: 'Edit only' },
    { mode: 'split' as ViewMode, icon: Columns, label: 'Split view' },
    { mode: 'preview' as ViewMode, icon: Eye, label: 'Preview only' },
  ];

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* Sidebar */}
      <div
        className={cn(
          'transition-all duration-300 ease-out flex-shrink-0',
          sidebarOpen ? 'w-72' : 'w-0'
        )}
      >
        {sidebarOpen && (
          <Sidebar
            notes={notes}
            activeNoteId={activeNoteId}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelectNote={setActiveNoteId}
            onCreateNote={handleCreateNote}
            onDeleteNote={handleDeleteNote}
          />
        )}
      </div>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Toolbar */}
        <header className="flex items-center justify-between px-4 py-3 border-b border-border bg-background">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-secondary transition-colors"
              aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
            >
              {sidebarOpen ? <PanelLeft size={18} /> : <Menu size={18} />}
            </button>
            {activeNote && (
              <span className="text-sm text-muted-foreground hidden sm:block">
                Last saved:{' '}
                {new Date(activeNote.updatedAt).toLocaleTimeString()}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            {/* View Mode Toggle */}
            <div className="flex items-center bg-secondary rounded-lg p-0.5">
              {viewModeButtons.map(({ mode, icon: Icon, label }) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={cn(
                    'p-2 rounded-md transition-all',
                    viewMode === mode
                      ? 'bg-background shadow-soft text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                  aria-label={label}
                  title={label}
                >
                  <Icon size={16} />
                </button>
              ))}
            </div>

            {/* Copy Button */}
            {activeNote && (
              <button
                onClick={handleCopyMarkdown}
                className="p-2 rounded-lg hover:bg-secondary transition-colors ml-2"
                aria-label="Copy markdown"
                title="Copy markdown"
              >
                {isCopied ? (
                  <Check size={18} className="text-accent-foreground" />
                ) : (
                  <Copy size={18} />
                )}
              </button>
            )}
          </div>
        </header>

        {/* Editor/Preview Area */}
        {activeNote ? (
          <div className="flex-1 flex overflow-hidden">
            {/* Editor Panel */}
            {(viewMode === 'split' || viewMode === 'edit') && (
              <div
                className={cn(
                  'flex-1 overflow-hidden border-r border-border',
                  viewMode === 'split' && 'max-w-[50%]'
                )}
              >
                <Editor
                  note={activeNote}
                  onUpdateContent={handleUpdateContent}
                  onUpdateTitle={handleUpdateTitle}
                  onUpdateTags={handleUpdateTags}
                />
              </div>
            )}

            {/* Preview Panel */}
            {(viewMode === 'split' || viewMode === 'preview') && (
              <div className="flex-1 overflow-hidden">
                <Preview note={activeNote} />
              </div>
            )}
          </div>
        ) : (
          /* Empty State */
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-xl font-semibold text-muted-foreground mb-2">
                No note selected
              </h2>
              <p className="text-sm text-muted-foreground mb-4">
                Select a note from the sidebar or create a new one
              </p>
              <button
                onClick={handleCreateNote}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                Create New Note
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
