/**
 * Note interface - structured for easy backend migration
 * All fields are serializable for localStorage/API compatibility
 */
export interface Note {
  id: string;
  title: string;
  content: string; // Markdown string
  tags: string[];
  updatedAt: number; // Unix timestamp for easy sorting/comparison
  createdAt: number;
}

/**
 * Default note template for new notes
 */
export const createNewNote = (id: string): Note => ({
  id,
  title: 'Untitled',
  content: '',
  tags: [],
  updatedAt: Date.now(),
  createdAt: Date.now(),
});

/**
 * Sample welcome note with markdown examples
 */
export const WELCOME_NOTE_CONTENT = `# Welcome to Your Knowledge Base! 📚

This is your personal space to capture ideas, notes, and knowledge.

## Getting Started

- **Create notes** using the + button in the sidebar
- **Write in Markdown** on the left, see the preview on the right
- **Add tags** to organize your notes (e.g., #project, #idea)
- **Search** through your notes using the search bar

## Markdown Examples

### Text Formatting

You can write **bold text**, *italic text*, or ~~strikethrough~~.

### Code

Inline \`code\` looks like this.

\`\`\`javascript
// Code blocks are supported too!
function greet(name) {
  return \`Hello, \${name}!\`;
}
\`\`\`

### Lists

- Item one
- Item two
  - Nested item
  - Another nested item

### Task Lists

- [x] Learn Markdown
- [x] Create first note
- [ ] Build something amazing

### Blockquotes

> "The only way to do great work is to love what you do."
> — Steve Jobs

### Tables

| Feature | Status |
|---------|--------|
| Auto-save | ✅ |
| Search | ✅ |
| Tags | ✅ |

---

Happy note-taking! 🚀
`;
