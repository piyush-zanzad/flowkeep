import { useEffect, useId, useState } from 'react';
import mermaid from 'mermaid';
import { AlertCircle, Download, FileCode2, Sparkles } from 'lucide-react';
import { MERMAID_TEMPLATES } from '../../lib/noteUtils';
import { useTheme } from '../../context/ThemeContext';

export default function MermaidEditor({ title, onTitleChange, content, onContentChange }) {
  const { theme } = useTheme();
  const rawId = useId().replace(/:/g, '-');
  const [svgMarkup, setSvgMarkup] = useState('');
  const [syntaxError, setSyntaxError] = useState(null);

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: theme === 'dark' ? 'dark' : 'default',
      securityLevel: 'strict',
      suppressErrorRendering: true,
    });
  }, [theme]);

  useEffect(() => {
    let cancelled = false;
    const source = (content || '').trim();

    if (!source) {
      setSvgMarkup('');
      setSyntaxError(null);
      return undefined;
    }

    const timer = setTimeout(async () => {
      try {
        await mermaid.parse(source);
        const renderId = `flowkeep-mermaid-${rawId}-${Date.now()}`;
        const { svg } = await mermaid.render(renderId, source);
        if (!cancelled) {
          setSvgMarkup(svg);
          setSyntaxError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setSyntaxError(err?.message || 'Invalid Mermaid syntax.');
        }
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [content, theme, rawId]);

  const handleExportSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeName = (title || 'diagram')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-');
    link.href = url;
    link.download = `${safeName || 'diagram'}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.target;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = content.slice(0, start) + '  ' + content.slice(end);
      onContentChange(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  return (
    <div className="flex h-full flex-col gap-3 p-4 sm:p-6">
      <input
        type="text"
        value={title}
        onChange={(e) => onTitleChange(e.target.value)}
        placeholder="Mermaid diagram title..."
        className="w-full border-none bg-transparent text-2xl font-black tracking-tight text-[#13172b] placeholder-slate-400 focus:outline-none dark:text-[#fbf5e8] dark:placeholder-slate-500"
      />

      {/* Template & Export Toolbar */}
      <div className="toon-panel flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#efe3ca] p-2.5 dark:bg-[#1b2240]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-[#13172b] dark:text-[#c4b5fd]">
            <Sparkles className="h-3.5 w-3.5 text-[#ff6b35]" />
            Templates:
          </span>
          {Object.entries(MERMAID_TEMPLATES).map(([key, tpl]) => (
            <button
              key={key}
              type="button"
              onClick={() => onContentChange(tpl.code)}
              className="toon-btn rounded-xl bg-white px-2.5 py-1 text-xs font-extrabold text-[#13172b] hover:bg-[#c4b5fd] dark:bg-[#13172b] dark:text-[#fbf5e8] dark:hover:bg-[#2563eb]"
            >
              {tpl.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleExportSvg}
          disabled={!svgMarkup || Boolean(syntaxError)}
          className="toon-btn inline-flex items-center gap-1.5 rounded-xl bg-[#5eead4] px-3 py-1.5 text-xs font-extrabold text-[#13172b] hover:bg-[#99f6e4] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Download className="h-3.5 w-3.5" />
          Export SVG
        </button>
      </div>

      {/* Split Pane */}
      <div className="grid min-h-[420px] flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Left: Code Editor */}
        <div className="toon-panel flex flex-col overflow-hidden rounded-2xl bg-white dark:bg-[#1b2240]">
          <div className="flex items-center justify-between border-b-2 border-[#13172b] bg-[#efe3ca] px-3 py-2 text-xs font-extrabold text-[#13172b] dark:border-[#2e3866] dark:bg-[#13172b] dark:text-[#fbf5e8]">
            <span className="inline-flex items-center gap-1.5">
              <FileCode2 className="h-3.5 w-3.5 text-[#2563eb] dark:text-[#67e8f9]" />
              Mermaid Syntax
            </span>
            <span className="font-semibold opacity-75">Live auto-render</span>
          </div>
          <textarea
            value={content}
            onChange={(e) => onContentChange(e.target.value)}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            placeholder="Write Mermaid syntax here (e.g. flowchart TD)..."
            className="h-full min-h-[360px] w-full flex-1 resize-none bg-transparent p-4 font-mono text-xs font-medium leading-relaxed text-[#13172b] placeholder-slate-400 focus:outline-none dark:text-[#fbf5e8] dark:placeholder-slate-500"
          />
        </div>

        {/* Right: Live SVG Preview */}
        <div className="toon-panel flex flex-col overflow-hidden rounded-2xl bg-white dark:bg-[#1b2240]">
          <div className="flex items-center justify-between border-b-2 border-[#13172b] bg-[#efe3ca] px-3 py-2 text-xs font-extrabold text-[#13172b] dark:border-[#2e3866] dark:bg-[#13172b] dark:text-[#fbf5e8]">
            <span>Live SVG Preview</span>
            {syntaxError ? (
              <span className="rounded-full border border-[#13172b] bg-[#ff6b35] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                Syntax Error
              </span>
            ) : (
              <span className="rounded-full border border-[#13172b] bg-[#5eead4] px-2.5 py-0.5 text-[11px] font-extrabold text-[#13172b]">
                Valid
              </span>
            )}
          </div>

          {syntaxError && (
            <div className="m-3 flex items-start gap-2 rounded-xl border-2 border-[#13172b] bg-[#fee2e2] p-3 text-xs font-bold text-[#991b1b]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="min-w-0">
                <p className="font-extrabold">Mermaid syntax error</p>
                <pre className="mt-1 whitespace-pre-wrap font-mono text-[11px] leading-snug">
                  {syntaxError}
                </pre>
              </div>
            </div>
          )}

          <div className="flex flex-1 items-center justify-center overflow-auto p-4">
            {svgMarkup ? (
              <div
                className="max-w-full overflow-auto [&_svg]:max-w-full"
                dangerouslySetInnerHTML={{ __html: svgMarkup }}
              />
            ) : (
              <p className="text-sm font-medium text-slate-400">
                Enter Mermaid syntax or pick a template above to preview your diagram.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
