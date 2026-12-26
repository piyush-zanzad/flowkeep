import { Bell, FileText, GitBranch, Pin, Search, StickyNote, Workflow } from 'lucide-react';

export default function EmptyState({ filter, searchQuery, onClearSearch, onCreateNote }) {
  if (searchQuery) {
    return (
      <div className="toon-panel flex flex-col items-center justify-center rounded-2xl bg-[#fbf5e8]/95 px-6 py-16 text-center dark:bg-[#1b2240]/95">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#13172b] bg-[#67e8f9] text-[#13172b] shadow-[3px_3px_0px_#13172b]">
          <Search className="h-6 w-6" />
        </div>
        <h3 className="text-base font-black text-[#13172b] dark:text-[#fbf5e8]">
          No matching notes found
        </h3>
        <p className="mt-1 max-w-sm text-sm font-medium text-[#262c47] dark:text-[#c4b5fd]">
          No notes matched &ldquo;{searchQuery}&rdquo;. Try another keyword or clear your search filter.
        </p>
        <button
          type="button"
          onClick={onClearSearch}
          className="toon-btn mt-4 rounded-xl bg-[#2563eb] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#1d4ed8]"
        >
          Clear search
        </button>
      </div>
    );
  }

  const configs = {
    pinned: {
      icon: Pin,
      title: 'No pinned notes yet',
      description: 'Pin important notes, flowcharts, or diagrams to keep them right at the top.',
      ctaType: 'text',
      ctaLabel: 'Create a Text Note',
    },
    reminders: {
      icon: Bell,
      title: 'No reminders scheduled',
      description:
        'Open any note, flowchart, or diagram and set a reminder timestamp to get notified here and on your desktop.',
      ctaType: 'text',
      ctaLabel: 'Create Note with Reminder',
    },
    canvas: {
      icon: Workflow,
      title: 'No visual flowcharts yet',
      description:
        'Design interactive node-and-arrow flows with Start/End, Process, and Decision blocks.',
      ctaType: 'canvas',
      ctaLabel: '+ New Visual Flowchart',
    },
    mermaid: {
      icon: GitBranch,
      title: 'No Mermaid diagrams yet',
      description:
        'Write Mermaid syntax with live SVG previews, starter templates, and one-click SVG export.',
      ctaType: 'mermaid',
      ctaLabel: '+ New Mermaid Diagram',
    },
    all: {
      icon: StickyNote,
      title: 'Welcome to FlowKeep',
      description:
        'Capture rich text notes, map cel-shaded visual flowcharts, or write Mermaid diagrams — all with smart reminders.',
      ctaType: null,
    },
  };

  const cfg = configs[filter] || configs.all;
  const Icon = cfg.icon;

  return (
    <div className="toon-panel flex flex-col items-center justify-center rounded-2xl bg-[#fbf5e8]/95 px-6 py-16 text-center dark:bg-[#1b2240]/95">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#13172b] bg-[#5eead4] text-[#13172b] shadow-[3px_3px_0px_#13172b]">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-lg font-black text-[#13172b] dark:text-[#fbf5e8]">{cfg.title}</h3>
      <p className="mt-1.5 max-w-md text-sm font-medium text-[#262c47] dark:text-[#c4b5fd]">
        {cfg.description}
      </p>

      {cfg.ctaType ? (
        <button
          type="button"
          onClick={() => onCreateNote(cfg.ctaType)}
          className="toon-btn mt-5 inline-flex items-center gap-2 rounded-xl bg-[#2563eb] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-[#1d4ed8]"
        >
          {cfg.ctaLabel}
        </button>
      ) : (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onCreateNote('text')}
            className="toon-btn inline-flex items-center gap-2 rounded-xl bg-[#2563eb] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-[#1d4ed8]"
          >
            <FileText className="h-4 w-4" />
            New Text Note
          </button>
          <button
            type="button"
            onClick={() => onCreateNote('canvas')}
            className="toon-btn inline-flex items-center gap-2 rounded-xl bg-[#5eead4] px-4 py-2.5 text-sm font-extrabold text-[#13172b] hover:bg-[#99f6e4]"
          >
            <Workflow className="h-4 w-4" />
            New Visual Flowchart
          </button>
          <button
            type="button"
            onClick={() => onCreateNote('mermaid')}
            className="toon-btn inline-flex items-center gap-2 rounded-xl bg-[#c4b5fd] px-4 py-2.5 text-sm font-extrabold text-[#13172b] hover:bg-[#ddd6fe]"
          >
            <GitBranch className="h-4 w-4" />
            New Mermaid Diagram
          </button>
        </div>
      )}
    </div>
  );
}
