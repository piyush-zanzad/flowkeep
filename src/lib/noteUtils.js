export const NOTE_COLORS = [
  {
    id: 'default',
    label: 'Cream',
    swatch: 'bg-[#fbf5e8] border-[#13172b] dark:bg-[#1b2240] dark:border-[#c4b5fd]',
    card: 'bg-[#fbf5e8] border-[#13172b] shadow-[4px_4px_0px_#13172b] dark:bg-[#1b2240]/95 dark:border-[#2e3866] dark:shadow-[4px_4px_0px_#080a16]',
    accent: 'bg-[#efe3ca] text-[#13172b] dark:bg-[#262c47] dark:text-[#fbf5e8]',
  },
  {
    id: 'sky',
    label: 'Cyan Sky',
    swatch: 'bg-[#67e8f9] border-[#13172b] dark:bg-[#0891b2] dark:border-[#67e8f9]',
    card: 'bg-[#cffafe] border-[#13172b] shadow-[4px_4px_0px_#13172b] dark:bg-[#123347]/95 dark:border-[#22d3ee] dark:shadow-[4px_4px_0px_#080a16]',
    accent: 'bg-[#a5f3fc] text-[#13172b] dark:bg-[#164e63] dark:text-[#cffafe]',
  },
  {
    id: 'violet',
    label: 'Lavender',
    swatch: 'bg-[#ddd6fe] border-[#13172b] dark:bg-[#7c3aed] dark:border-[#ddd6fe]',
    card: 'bg-[#ede9fe] border-[#13172b] shadow-[4px_4px_0px_#13172b] dark:bg-[#271f4d]/95 dark:border-[#a78bfa] dark:shadow-[4px_4px_0px_#080a16]',
    accent: 'bg-[#ddd6fe] text-[#13172b] dark:bg-[#4c1d95] dark:text-[#ede9fe]',
  },
  {
    id: 'emerald',
    label: 'Mint',
    swatch: 'bg-[#5eead4] border-[#13172b] dark:bg-[#059669] dark:border-[#5eead4]',
    card: 'bg-[#ccfbf1] border-[#13172b] shadow-[4px_4px_0px_#13172b] dark:bg-[#113b38]/95 dark:border-[#34d399] dark:shadow-[4px_4px_0px_#080a16]',
    accent: 'bg-[#99f6e4] text-[#13172b] dark:bg-[#065f46] dark:text-[#d1fae5]',
  },
  {
    id: 'indigo',
    label: 'Electric Blue',
    swatch: 'bg-[#93c5fd] border-[#13172b] dark:bg-[#2563eb] dark:border-[#93c5fd]',
    card: 'bg-[#dbeafe] border-[#13172b] shadow-[4px_4px_0px_#13172b] dark:bg-[#172554]/95 dark:border-[#3b82f6] dark:shadow-[4px_4px_0px_#080a16]',
    accent: 'bg-[#bfdbfe] text-[#13172b] dark:bg-[#1d4ed8] dark:text-[#dbeafe]',
  },
  {
    id: 'amber',
    label: 'Tangerine',
    swatch: 'bg-[#fdba74] border-[#13172b] dark:bg-[#ea580c] dark:border-[#fdba74]',
    card: 'bg-[#ffedd5] border-[#13172b] shadow-[4px_4px_0px_#13172b] dark:bg-[#3f2014]/95 dark:border-[#ff6b35] dark:shadow-[4px_4px_0px_#080a16]',
    accent: 'bg-[#fed7aa] text-[#13172b] dark:bg-[#9a3412] dark:text-[#ffedd5]',
  },
  {
    id: 'rose',
    label: 'Arcade Red',
    swatch: 'bg-[#fca5a5] border-[#13172b] dark:bg-[#dc2626] dark:border-[#fca5a5]',
    card: 'bg-[#fee2e2] border-[#13172b] shadow-[4px_4px_0px_#13172b] dark:bg-[#3f1620]/95 dark:border-[#f87171] dark:shadow-[4px_4px_0px_#080a16]',
    accent: 'bg-[#fecaca] text-[#13172b] dark:bg-[#991b1b] dark:text-[#fee2e2]',
  },
];

export function getColorConfig(colorId) {
  return NOTE_COLORS.find((c) => c.id === colorId) || NOTE_COLORS[0];
}

export function parseTextNoteContent(raw) {
  if (!raw || typeof raw !== 'string') {
    return { body: '', tags: [] };
  }
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && typeof parsed.body === 'string') {
      return {
        body: parsed.body,
        tags: Array.isArray(parsed.tags)
          ? parsed.tags.filter((t) => typeof t === 'string' && t.trim())
          : [],
      };
    }
  } catch {
    // Legacy or plain text string fallback
  }
  return { body: raw, tags: [] };
}

export function serializeTextNoteContent(body, tags = []) {
  const cleanTags = Array.from(
    new Set(
      (tags || [])
        .map((t) => t.trim())
        .filter(Boolean)
    )
  );
  return JSON.stringify({
    body: body || '',
    tags: cleanTags,
  });
}

export const DEFAULT_CANVAS_DATA = {
  nodes: [
    {
      id: 'node-start',
      type: 'startEnd',
      position: { x: 220, y: 40 },
      data: { label: 'Start' },
    },
    {
      id: 'node-process',
      type: 'process',
      position: { x: 195, y: 150 },
      data: { label: 'Process Input' },
    },
    {
      id: 'node-decision',
      type: 'decision',
      position: { x: 195, y: 270 },
      data: { label: 'Valid Data?' },
    },
  ],
  edges: [
    {
      id: 'edge-1',
      source: 'node-start',
      target: 'node-process',
      type: 'smoothstep',
      markerEnd: { type: 'arrowclosed' },
    },
    {
      id: 'edge-2',
      source: 'node-process',
      target: 'node-decision',
      type: 'smoothstep',
      markerEnd: { type: 'arrowclosed' },
    },
  ],
};

export function parseCanvasContent(raw) {
  if (!raw || typeof raw !== 'string') {
    return { nodes: [], edges: [] };
  }
  try {
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.nodes) && Array.isArray(parsed.edges)) {
      return {
        nodes: parsed.nodes,
        edges: parsed.edges,
      };
    }
  } catch {
    // Fallback to empty graph
  }
  return { nodes: [], edges: [] };
}

export const MERMAID_TEMPLATES = {
  flowchart: {
    label: 'Flowchart',
    code: `flowchart TD
  A([Start]) --> B[Draft Note or Idea]
  B --> C{Needs Visual Flow?}
  C -->|Yes| D[Open Canvas or Mermaid]
  C -->|No| E[Save as Text Note]
  D --> F([Done])
  E --> F`,
  },
  sequence: {
    label: 'Sequence Diagram',
    code: `sequenceDiagram
  autonumber
  actor User
  participant App as FlowKeep UI
  participant DB as Supabase PostgreSQL

  User->>App: Create Note & Set Reminder
  App->>DB: INSERT INTO notes (RLS checked)
  DB-->>App: 201 Created (note row)
  App-->>User: Show Toast & Schedule Alert`,
  },
  er: {
    label: 'ER Diagram',
    code: `erDiagram
  AUTH_USERS ||--o{ NOTES : owns
  AUTH_USERS {
    uuid id PK
    string email
  }
  NOTES {
    uuid id PK
    uuid user_id FK
    string title
    string note_type
    text content
    string color
    boolean is_pinned
    timestamptz reminder_at
    boolean is_reminded
  }`,
  },
};

export function toLocalDateTimeInput(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function fromLocalDateTimeInput(localStr) {
  if (!localStr) return null;
  const date = new Date(localStr);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

export function formatReminderDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function getReminderStatus(note) {
  if (!note?.reminder_at) {
    return { state: 'none', formatted: '' };
  }
  const reminderTime = new Date(note.reminder_at).getTime();
  if (Number.isNaN(reminderTime)) {
    return { state: 'none', formatted: '' };
  }
  const formatted = formatReminderDate(note.reminder_at);
  const isPast = reminderTime <= Date.now();
  if (note.is_reminded) {
    return { state: 'reminded', formatted };
  }
  if (isPast) {
    return { state: 'overdue', formatted };
  }
  return { state: 'upcoming', formatted };
}

const HTML_TAG_REGEX = /<\/?(p|div|br|b|strong|i|em|u|s|strike|code|pre|h[1-3]|ul|ol|li|span|font|input)[\s>/]/i;

export function isHtmlContent(str) {
  return typeof str === 'string' && HTML_TAG_REGEX.test(str);
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function applyInlineMarkdown(escapedLine) {
  return escapedLine
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/~~([^~]+)~~/g, '<s>$1</s>');
}

export function sanitizeRichHtml(html) {
  if (!html || typeof html !== 'string') return '';
  if (typeof DOMParser === 'undefined') return html;

  const doc = new DOMParser().parseFromString(html, 'text/html');
  const allowedTags = new Set([
    'P',
    'DIV',
    'BR',
    'B',
    'STRONG',
    'I',
    'EM',
    'U',
    'S',
    'STRIKE',
    'CODE',
    'PRE',
    'H1',
    'H2',
    'H3',
    'UL',
    'OL',
    'LI',
    'SPAN',
    'FONT',
    'INPUT',
  ]);

  const walk = (node) => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === 1) {
        if (!allowedTags.has(child.tagName)) {
          if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED'].includes(child.tagName)) {
            child.remove();
            continue;
          }
          walk(child);
          const frag = doc.createDocumentFragment();
          while (child.firstChild) frag.appendChild(child.firstChild);
          child.replaceWith(frag);
          continue;
        }

        const attrs = Array.from(child.attributes);
        for (const attr of attrs) {
          const name = attr.name.toLowerCase();
          const keep =
            name === 'style' ||
            name === 'color' ||
            name === 'class' ||
            name === 'data-checklist' ||
            name === 'data-checked' ||
            (child.tagName === 'INPUT' && (name === 'type' || name === 'checked'));
          if (!keep) {
            child.removeAttribute(attr.name);
          }
        }

        if (child.tagName === 'INPUT') {
          child.setAttribute('type', 'checkbox');
        }
        walk(child);
      }
    }
  };

  walk(doc.body);
  return doc.body.innerHTML;
}

export function markdownToRichHtml(raw) {
  if (!raw || typeof raw !== 'string') return '';
  if (isHtmlContent(raw)) {
    return sanitizeRichHtml(raw);
  }

  const lines = raw.split('\n');
  const out = [];
  let inUl = false;

  const closeUl = () => {
    if (inUl) {
      out.push('</ul>');
      inUl = false;
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('- [x] ') || trimmed.startsWith('- [X] ')) {
      closeUl();
      const text = applyInlineMarkdown(escapeHtml(trimmed.slice(6)));
      out.push(
        `<div data-checklist="true" data-checked="true" class="fk-check-item"><input type="checkbox" checked="checked" /><span>${text || '<br>'}</span></div>`
      );
    } else if (trimmed.startsWith('- [ ] ')) {
      closeUl();
      const text = applyInlineMarkdown(escapeHtml(trimmed.slice(6)));
      out.push(
        `<div data-checklist="true" data-checked="false" class="fk-check-item"><input type="checkbox" /><span>${text || '<br>'}</span></div>`
      );
    } else if (trimmed.startsWith('- ')) {
      if (!inUl) {
        out.push('<ul>');
        inUl = true;
      }
      out.push(`<li>${applyInlineMarkdown(escapeHtml(trimmed.slice(2)))}</li>`);
    } else if (trimmed.startsWith('### ')) {
      closeUl();
      out.push(`<h3>${applyInlineMarkdown(escapeHtml(trimmed.slice(4)))}</h3>`);
    } else if (trimmed.startsWith('## ')) {
      closeUl();
      out.push(`<h2>${applyInlineMarkdown(escapeHtml(trimmed.slice(3)))}</h2>`);
    } else if (trimmed.startsWith('# ')) {
      closeUl();
      out.push(`<h1>${applyInlineMarkdown(escapeHtml(trimmed.slice(2)))}</h1>`);
    } else if (!trimmed) {
      closeUl();
      out.push('<p><br></p>');
    } else {
      closeUl();
      out.push(`<p>${applyInlineMarkdown(escapeHtml(line))}</p>`);
    }
  }
  closeUl();
  return out.join('');
}

export function richHtmlToPlainText(raw) {
  if (!raw || typeof raw !== 'string') return '';
  if (!isHtmlContent(raw)) {
    return raw
      .replace(/^- \[x\] /gim, '☑ ')
      .replace(/^- \[ \] /gim, '☐ ')
      .trim();
  }

  if (typeof DOMParser === 'undefined') {
    return raw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  const doc = new DOMParser().parseFromString(raw, 'text/html');
  doc.body.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    const isChecked = cb.hasAttribute('checked') || cb.checked;
    cb.replaceWith(doc.createTextNode(isChecked ? '☑ ' : '☐ '));
  });
  doc.body.querySelectorAll('br').forEach((br) => br.replaceWith(doc.createTextNode('\n')));
  doc.body.querySelectorAll('p, div, h1, h2, h3, li').forEach((el) => {
    el.appendChild(doc.createTextNode('\n'));
  });
  return (doc.body.textContent || '').replace(/\n{3,}/g, '\n\n').trim();
}

export function getNotePreview(note) {
  if (!note) return { summary: '', tags: [] };
  if (note.note_type === 'text') {
    const { body, tags } = parseTextNoteContent(note.content);
    const plain = richHtmlToPlainText(body);
    return {
      summary: plain || 'Empty text note...',
      tags,
    };
  }
  if (note.note_type === 'canvas') {
    const { nodes, edges } = parseCanvasContent(note.content);
    const nodeLabels = nodes
      .slice(0, 3)
      .map((n) => n?.data?.label)
      .filter(Boolean)
      .join(' → ');
    return {
      summary:
        nodes.length > 0
          ? `${nodes.length} node${nodes.length === 1 ? '' : 's'}, ${edges.length} edge${edges.length === 1 ? '' : 's'}${nodeLabels ? ` (${nodeLabels})` : ''}`
          : 'Empty visual flowchart',
      tags: [],
    };
  }
  if (note.note_type === 'mermaid') {
    const lines = (note.content || '')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    return {
      summary: lines.slice(0, 3).join('\n') || 'Empty Mermaid diagram...',
      tags: [],
    };
  }
  return { summary: '', tags: [] };
}

export function getStarterContentForType(noteType) {
  if (noteType === 'canvas') {
    return JSON.stringify(DEFAULT_CANVAS_DATA);
  }
  if (noteType === 'mermaid') {
    return MERMAID_TEMPLATES.flowchart.code;
  }
  return serializeTextNoteContent('', []);
}
