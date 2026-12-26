import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bold,
  CheckSquare,
  Code,
  Heading2,
  Highlighter,
  Italic,
  List,
  Palette,
  Plus,
  RemoveFormatting,
  Strikethrough,
  Tag,
  Underline,
  X,
} from 'lucide-react';
import {
  getColorConfig,
  markdownToRichHtml,
  parseTextNoteContent,
  richHtmlToPlainText,
  sanitizeRichHtml,
  serializeTextNoteContent,
} from '../../lib/noteUtils';

const TEXT_COLORS = [
  { label: 'Default Ink', value: '#13172b', darkValue: '#fbf5e8', swatch: '#13172b' },
  { label: 'Electric Blue', value: '#2563eb', darkValue: '#60a5fa', swatch: '#2563eb' },
  { label: 'Cyan', value: '#0891b2', darkValue: '#22d3ee', swatch: '#0891b2' },
  { label: 'Mint / Emerald', value: '#059669', darkValue: '#34d399', swatch: '#059669' },
  { label: 'Purple', value: '#7c3aed', darkValue: '#c4b5fd', swatch: '#7c3aed' },
  { label: 'Tangerine', value: '#ea580c', darkValue: '#fb923c', swatch: '#ea580c' },
  { label: 'Arcade Red', value: '#dc2626', darkValue: '#f87171', swatch: '#dc2626' },
];

const HIGHLIGHT_COLORS = [
  { label: 'None', value: 'transparent', swatch: '#ffffff' },
  { label: 'Cyan Pop', value: '#a5f3fc', swatch: '#67e8f9' },
  { label: 'Mint Pop', value: '#99f6e4', swatch: '#5eead4' },
  { label: 'Lavender Pop', value: '#ddd6fe', swatch: '#c4b5fd' },
  { label: 'Tangerine Pop', value: '#fed7aa', swatch: '#fdba74' },
];

export default function TextEditor({
  noteId,
  noteColor = 'default',
  title,
  onTitleChange,
  content,
  onContentChange,
}) {
  const { body, tags } = parseTextNoteContent(content);
  const [tagInput, setTagInput] = useState('');
  const [colorMenuOpen, setColorMenuOpen] = useState(false);
  const [highlightMenuOpen, setHighlightMenuOpen] = useState(false);
  const [activeTextColor, setActiveTextColor] = useState('#2563eb');
  const [activeFormats, setActiveFormats] = useState({
    bold: false,
    italic: false,
    underline: false,
    strike: false,
    list: false,
    heading: false,
    code: false,
  });

  const editorRef = useRef(null);
  const tagsRef = useRef(tags);
  tagsRef.current = tags;
  const loadedNoteKeyRef = useRef(null);

  const syncHtmlToParent = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const cleaned = sanitizeRichHtml(el.innerHTML);
    onContentChange(serializeTextNoteContent(cleaned, tagsRef.current));
  }, [onContentChange]);

  // Initialize editor HTML when switching notes (or first mount)
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    const key = noteId || 'current';
    if (loadedNoteKeyRef.current !== key) {
      loadedNoteKeyRef.current = key;
      const initialHtml = markdownToRichHtml(body);
      el.innerHTML = initialHtml;
    }
  }, [noteId, body]);

  const refreshActiveFormats = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount || !el.contains(sel.anchorNode)) return;

    let node = sel.anchorNode;
    let inHeading = false;
    let inCode = false;
    while (node && node !== el) {
      if (node.nodeType === 1) {
        if (/^H[1-3]$/.test(node.tagName)) inHeading = true;
        if (node.tagName === 'CODE') inCode = true;
      }
      node = node.parentNode;
    }

    setActiveFormats({
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
      strike: document.queryCommandState('strikeThrough'),
      list: document.queryCommandState('insertUnorderedList'),
      heading: inHeading,
      code: inCode,
    });
  }, []);

  useEffect(() => {
    document.addEventListener('selectionchange', refreshActiveFormats);
    return () => document.removeEventListener('selectionchange', refreshActiveFormats);
  }, [refreshActiveFormats]);

  const focusEditor = () => {
    editorRef.current?.focus();
  };

  const runExec = (command, value = null) => {
    focusEditor();
    document.execCommand('styleWithCSS', false, true);
    document.execCommand(command, false, value);
    syncHtmlToParent();
    refreshActiveFormats();
  };

  const toggleHeading = () => {
    focusEditor();
    const block = activeFormats.heading ? 'P' : 'H2';
    document.execCommand('formatBlock', false, block);
    syncHtmlToParent();
    refreshActiveFormats();
  };

  const toggleInlineCode = () => {
    focusEditor();
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) return;
    const range = sel.getRangeAt(0);
    const selectedText = range.toString();

    let node = sel.anchorNode;
    while (node && node !== editorRef.current) {
      if (node.nodeType === 1 && node.tagName === 'CODE') {
        const textNode = document.createTextNode(node.textContent || '');
        node.replaceWith(textNode);
        const newRange = document.createRange();
        newRange.selectNodeContents(textNode);
        sel.removeAllRanges();
        sel.addRange(newRange);
        syncHtmlToParent();
        refreshActiveFormats();
        return;
      }
      node = node.parentNode;
    }

    const codeEl = document.createElement('code');
    codeEl.textContent = selectedText || 'code';
    range.deleteContents();
    range.insertNode(codeEl);

    const newRange = document.createRange();
    newRange.setStartAfter(codeEl);
    newRange.collapse(true);
    sel.removeAllRanges();
    sel.addRange(newRange);
    syncHtmlToParent();
    refreshActiveFormats();
  };

  const createChecklistNode = (text = '', checked = false) => {
    const row = document.createElement('div');
    row.setAttribute('data-checklist', 'true');
    row.setAttribute('data-checked', checked ? 'true' : 'false');
    row.className = 'fk-check-item';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    if (checked) {
      checkbox.checked = true;
      checkbox.setAttribute('checked', 'checked');
    }

    const span = document.createElement('span');
    if (text) {
      span.textContent = text;
    } else {
      span.innerHTML = 'To-do item';
    }

    row.appendChild(checkbox);
    row.appendChild(span);
    return { row, span };
  };

  const insertChecklistItem = () => {
    focusEditor();
    const el = editorRef.current;
    if (!el) return;
    const sel = window.getSelection();
    const selectedText = sel && sel.rangeCount ? sel.getRangeAt(0).toString().trim() : '';
    const { row, span } = createChecklistNode(selectedText || 'To-do item', false);

    if (sel && sel.rangeCount && el.contains(sel.anchorNode)) {
      const range = sel.getRangeAt(0);
      range.deleteContents();
      range.insertNode(row);
    } else {
      el.appendChild(row);
    }

    const nextRange = document.createRange();
    nextRange.selectNodeContents(span);
    sel?.removeAllRanges();
    sel?.addRange(nextRange);
    syncHtmlToParent();
  };

  const applyTextColor = (colorHex) => {
    setActiveTextColor(colorHex);
    setColorMenuOpen(false);
    runExec('foreColor', colorHex);
  };

  const applyHighlightColor = (bgHex) => {
    setHighlightMenuOpen(false);
    if (bgHex === 'transparent') {
      runExec('hiliteColor', 'transparent');
    } else {
      runExec('hiliteColor', bgHex);
    }
  };

  const clearFormatting = () => {
    focusEditor();
    document.execCommand('removeFormat', false, null);
    document.execCommand('formatBlock', false, 'P');
    syncHtmlToParent();
    refreshActiveFormats();
  };

  const handleEditorClick = (e) => {
    const target = e.target;
    if (target && target.tagName === 'INPUT' && target.type === 'checkbox') {
      const isChecked = target.checked;
      if (isChecked) {
        target.setAttribute('checked', 'checked');
      } else {
        target.removeAttribute('checked');
      }
      const row = target.closest('.fk-check-item');
      if (row) {
        row.setAttribute('data-checked', isChecked ? 'true' : 'false');
      }
      syncHtmlToParent();
    }
  };

  const handleEditorKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount) return;
      let node = sel.anchorNode;
      while (node && node !== editorRef.current) {
        if (node.nodeType === 1 && node.classList?.contains('fk-check-item')) {
          e.preventDefault();
          const span = node.querySelector('span');
          const textVal = (span?.textContent || '').trim();
          if (!textVal) {
            const p = document.createElement('p');
            p.innerHTML = '<br>';
            node.replaceWith(p);
            const r = document.createRange();
            r.setStart(p, 0);
            r.collapse(true);
            sel.removeAllRanges();
            sel.addRange(r);
          } else {
            const { row, span: nextSpan } = createChecklistNode('', false);
            nextSpan.innerHTML = '<br>';
            node.after(row);
            const r = document.createRange();
            r.setStart(nextSpan, 0);
            r.collapse(true);
            sel.removeAllRanges();
            sel.addRange(r);
          }
          syncHtmlToParent();
          return;
        }
        node = node.parentNode;
      }
    }
  };

  const handleAddTag = (e) => {
    e?.preventDefault();
    const cleaned = tagInput.trim().replace(/^#/, '');
    if (!cleaned) return;
    if (!tags.includes(cleaned)) {
      const nextTags = [...tags, cleaned];
      const currentHtml = editorRef.current ? sanitizeRichHtml(editorRef.current.innerHTML) : body;
      onContentChange(serializeTextNoteContent(currentHtml, nextTags));
    }
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove) => {
    const nextTags = tags.filter((t) => t !== tagToRemove);
    const currentHtml = editorRef.current ? sanitizeRichHtml(editorRef.current.innerHTML) : body;
    onContentChange(serializeTextNoteContent(currentHtml, nextTags));
  };

  const plainText = richHtmlToPlainText(body);
  const wordCount = plainText.trim() ? plainText.trim().split(/\s+/).length : 0;
  const noteSurface = getColorConfig(noteColor);

  return (
    <div className="flex h-full flex-col gap-4 p-4 sm:p-6">
      <input
        type="text"
        value={title}
        onChange={(e) => onTitleChange(e.target.value)}
        placeholder="Note title..."
        className="w-full border-none bg-transparent text-2xl font-black tracking-tight text-[#13172b] placeholder-slate-400 focus:outline-none dark:text-[#fbf5e8] dark:placeholder-slate-500"
      />

      {/* Tags Row */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-[#262c47] dark:text-[#c4b5fd]">
          <Tag className="h-3.5 w-3.5" />
          Tags:
        </span>
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full border-2 border-[#13172b] bg-[#c4b5fd] px-2.5 py-0.5 text-xs font-extrabold text-[#13172b]"
          >
            #{tag}
            <button
              type="button"
              onClick={() => handleRemoveTag(tag)}
              aria-label={`Remove tag ${tag}`}
              className="rounded-full p-0.5 hover:bg-black/10"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <form onSubmit={handleAddTag} className="inline-flex items-center gap-1.5">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            placeholder="Add tag..."
            className="w-28 rounded-xl border-2 border-[#13172b] bg-white px-2.5 py-1 text-xs font-bold text-[#13172b] placeholder-slate-400 focus:outline-none dark:border-[#2e3866] dark:bg-[#1b2240] dark:text-[#fbf5e8]"
          />
          <button
            type="submit"
            className="toon-btn inline-flex items-center gap-0.5 rounded-xl bg-[#5eead4] px-2.5 py-1 text-xs font-extrabold text-[#13172b] hover:bg-[#99f6e4]"
          >
            <Plus className="h-3 w-3" />
            Add
          </button>
        </form>
      </div>

      {/* Rich Formatting Toolbar */}
      <div className="toon-panel relative flex flex-wrap items-center gap-1.5 rounded-xl bg-[#efe3ca] px-3 py-2 dark:bg-[#1b2240]">
        {[
          { icon: Heading2, label: 'Heading', active: activeFormats.heading, action: toggleHeading },
          { icon: Bold, label: 'Bold (Ctrl+B)', active: activeFormats.bold, action: () => runExec('bold') },
          { icon: Italic, label: 'Italic (Ctrl+I)', active: activeFormats.italic, action: () => runExec('italic') },
          { icon: Underline, label: 'Underline (Ctrl+U)', active: activeFormats.underline, action: () => runExec('underline') },
          { icon: Strikethrough, label: 'Strikethrough', active: activeFormats.strike, action: () => runExec('strikeThrough') },
          { icon: List, label: 'Bullet List', active: activeFormats.list, action: () => runExec('insertUnorderedList') },
          { icon: CheckSquare, label: 'Checklist Tick Item', active: false, action: insertChecklistItem },
          { icon: Code, label: 'Inline Code', active: activeFormats.code, action: toggleInlineCode },
        ].map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.label}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={tool.action}
              title={tool.label}
              aria-label={tool.label}
              className={`rounded-lg border-2 p-1.5 transition ${
                tool.active
                  ? 'border-[#13172b] bg-[#5eead4] text-[#13172b] shadow-[2px_2px_0px_#13172b]'
                  : 'border-transparent text-[#13172b] hover:border-[#13172b] hover:bg-white dark:text-[#fbf5e8] dark:hover:border-[#2e3866] dark:hover:bg-[#13172b]'
              }`}
            >
              <Icon className="h-4 w-4" />
            </button>
          );
        })}

        {/* Text Color Picker */}
        <div className="relative">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setColorMenuOpen((o) => !o);
              setHighlightMenuOpen(false);
            }}
            title="Text color"
            aria-label="Text color"
            className="flex items-center gap-1 rounded-lg border-2 border-transparent px-2 py-1 text-xs font-extrabold text-[#13172b] hover:border-[#13172b] hover:bg-white dark:text-[#fbf5e8] dark:hover:border-[#2e3866] dark:hover:bg-[#13172b]"
          >
            <Palette className="h-4 w-4" />
            <span
              className="h-2.5 w-2.5 rounded-full border border-[#13172b]"
              style={{ backgroundColor: activeTextColor }}
            />
          </button>

          {colorMenuOpen && (
            <div className="toon-panel absolute left-0 top-10 z-30 flex items-center gap-1.5 rounded-xl bg-[#fbf5e8] p-2 dark:bg-[#1b2240]">
              {TEXT_COLORS.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => applyTextColor(c.value)}
                  title={c.label}
                  aria-label={`Text color ${c.label}`}
                  className="h-6 w-6 rounded-full border-2 border-[#13172b] transition-transform hover:scale-110"
                  style={{ backgroundColor: c.swatch }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Highlight Color Picker */}
        <div className="relative">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setHighlightMenuOpen((o) => !o);
              setColorMenuOpen(false);
            }}
            title="Highlight text"
            aria-label="Highlight text"
            className="rounded-lg border-2 border-transparent p-1.5 text-[#13172b] hover:border-[#13172b] hover:bg-white dark:text-[#fbf5e8] dark:hover:border-[#2e3866] dark:hover:bg-[#13172b]"
          >
            <Highlighter className="h-4 w-4" />
          </button>

          {highlightMenuOpen && (
            <div className="toon-panel absolute left-0 top-10 z-30 flex items-center gap-1.5 rounded-xl bg-[#fbf5e8] p-2 dark:bg-[#1b2240]">
              {HIGHLIGHT_COLORS.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => applyHighlightColor(c.value)}
                  title={`Highlight: ${c.label}`}
                  aria-label={`Highlight ${c.label}`}
                  className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#13172b] text-[10px] font-black text-[#13172b] transition-transform hover:scale-110"
                  style={{ backgroundColor: c.swatch }}
                >
                  {c.value === 'transparent' ? '×' : ''}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={clearFormatting}
          title="Clear formatting"
          aria-label="Clear formatting"
          className="rounded-lg border-2 border-transparent p-1.5 text-[#13172b] hover:border-[#13172b] hover:bg-white dark:text-[#fbf5e8] dark:hover:border-[#2e3866] dark:hover:bg-[#13172b]"
        >
          <RemoveFormatting className="h-4 w-4" />
        </button>
      </div>

      {/* Live Rich WYSIWYG Surface tinted by selected note color */}
      <div className={`min-h-[340px] flex-1 overflow-y-auto rounded-2xl border-2 p-5 transition-colors ${noteSurface.card}`}>
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={syncHtmlToParent}
          onClick={handleEditorClick}
          onKeyDown={handleEditorKeyDown}
          onKeyUp={refreshActiveFormats}
          data-placeholder="Start writing your note... Select text to apply Bold, Italic, Colors, Code, or click Checklist to add clickable to-do ticks."
          className="fk-editor min-h-[300px] w-full text-sm font-medium text-[#13172b] dark:text-[#fbf5e8]"
        />
      </div>

      <div className="flex items-center justify-between text-xs font-bold text-[#262c47] dark:text-[#c4b5fd]">
        <span>Live rich formatting · Click checkboxes directly to tick/untick</span>
        <span>
          {wordCount} {wordCount === 1 ? 'word' : 'words'} · {plainText.length} chars
        </span>
      </div>
    </div>
  );
}
