import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Bell,
  Box,
  ChevronLeft,
  ChevronRight,
  FileText,
  GitBranch,
  Layers,
  LogOut,
  Pin,
  Plus,
  StickyNote,
  Workflow,
  X,
} from 'lucide-react';

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  counts,
  onCreateNote,
  userEmail,
  onSignOut,
}) {
  const [newMenuOpen, setNewMenuOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'All Notes', icon: Layers, count: counts.all, end: true },
    { to: '/pinned', label: 'Pinned', icon: Pin, count: counts.pinned },
    {
      to: '/reminders',
      label: 'Reminders',
      icon: Bell,
      count: counts.reminders,
      highlight: counts.overdue > 0,
    },
    { to: '/flowcharts', label: 'Visual Flowcharts', icon: Workflow, count: counts.canvas },
    { to: '/diagrams', label: 'Mermaid Diagrams', icon: GitBranch, count: counts.mermaid },
    { to: '/world', label: '3D City View', icon: Box, count: null },
  ];

  const handleQuickCreate = (type) => {
    setNewMenuOpen(false);
    onCloseMobile?.();
    onCreateNote(type);
  };

  const sidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col border-r-2 border-[#13172b] bg-[#fbf5e8]/95 backdrop-blur-md dark:border-[#2e3866] dark:bg-[#1b2240]/95">
      {/* Brand Header */}
      <div
        className={`flex h-16 items-center border-b-2 border-[#13172b] dark:border-[#2e3866] ${
          collapsed && !isMobile ? 'justify-center px-2' : 'justify-between px-3.5'
        }`}
      >
        {(!collapsed || isMobile) && (
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#13172b] bg-[#2563eb] text-white shadow-[2px_2px_0px_#13172b]">
              <StickyNote className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-base font-black tracking-tight text-[#13172b] dark:text-[#fbf5e8]">
                FlowKeep
              </p>
              <p className="truncate text-[10px] font-extrabold uppercase tracking-wider text-[#ff6b35]">
                Retro-Future Plaza
              </p>
            </div>
          </div>
        )}

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-lg border-2 border-[#13172b] bg-white p-1 text-[#13172b] dark:border-[#2e3866] dark:bg-[#13172b] dark:text-[#fbf5e8]"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={`hidden items-center justify-center rounded-xl border-2 border-[#13172b] transition dark:border-[#2e3866] lg:inline-flex ${
              collapsed
                ? 'h-9 w-9 bg-[#2563eb] text-white shadow-[2px_2px_0px_#13172b] hover:bg-[#1d4ed8]'
                : 'bg-white p-1 text-[#13172b] hover:bg-[#5eead4] dark:bg-[#13172b] dark:text-[#fbf5e8] dark:hover:bg-[#2563eb]'
            }`}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
      </div>

      {/* New Button */}
      <div className="relative p-3">
        <button
          type="button"
          onClick={() => setNewMenuOpen((prev) => !prev)}
          title={collapsed && !isMobile ? 'New note' : undefined}
          className={`toon-btn flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563eb] py-2.5 text-sm font-extrabold text-white hover:bg-[#1d4ed8] ${
            collapsed && !isMobile ? 'px-0' : 'px-3'
          }`}
        >
          <Plus className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && <span>New</span>}
        </button>

        {newMenuOpen && (
          <div
            className={`toon-panel absolute z-30 mt-2 rounded-xl bg-[#fbf5e8] p-1.5 dark:bg-[#1b2240] ${
              collapsed && !isMobile ? 'left-3 w-52' : 'left-3 right-3'
            }`}
          >
            <button
              type="button"
              onClick={() => handleQuickCreate('text')}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-bold text-[#13172b] hover:bg-[#cffafe] dark:text-[#fbf5e8] dark:hover:bg-[#262c47]"
            >
              <FileText className="h-4 w-4 text-[#2563eb] dark:text-[#67e8f9]" />
              <div>
                <p className="font-extrabold">Text Note</p>
                <p className="text-[11px] opacity-75">Rich text &amp; tags</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => handleQuickCreate('canvas')}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-bold text-[#13172b] hover:bg-[#ccfbf1] dark:text-[#fbf5e8] dark:hover:bg-[#262c47]"
            >
              <Workflow className="h-4 w-4 text-[#059669] dark:text-[#5eead4]" />
              <div>
                <p className="font-extrabold">Visual Flowchart</p>
                <p className="text-[11px] opacity-75">Interactive node canvas</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => handleQuickCreate('mermaid')}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-bold text-[#13172b] hover:bg-[#ede9fe] dark:text-[#fbf5e8] dark:hover:bg-[#262c47]"
            >
              <GitBranch className="h-4 w-4 text-[#7c3aed] dark:text-[#c4b5fd]" />
              <div>
                <p className="font-extrabold">Mermaid Diagram</p>
                <p className="text-[11px] opacity-75">Code-to-SVG diagrams</p>
              </div>
            </button>
          </div>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto px-2.5 py-2" aria-label="Workspace filters">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => onCloseMobile?.()}
              title={collapsed && !isMobile ? item.label : undefined}
              className={({ isActive }) =>
                `group flex items-center rounded-xl border-2 py-2 text-sm font-bold transition ${
                  collapsed && !isMobile ? 'justify-center px-0' : 'justify-between px-3'
                } ${
                  isActive
                    ? 'border-[#13172b] bg-[#5eead4] text-[#13172b] shadow-[3px_3px_0px_#13172b] dark:border-[#090c18] dark:bg-[#2563eb] dark:text-white dark:shadow-[3px_3px_0px_#080a16]'
                    : 'border-transparent text-[#262c47] hover:border-[#13172b] hover:bg-[#efe3ca] dark:text-[#c4b5fd] dark:hover:border-[#2e3866] dark:hover:bg-[#262c47]'
                }`
              }
            >
              <span className={`flex min-w-0 items-center ${collapsed && !isMobile ? 'justify-center' : 'gap-3'}`}>
                <Icon className="h-4 w-4 shrink-0" />
                {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
              </span>
              {(!collapsed || isMobile) && item.count !== null && (
                <span
                  className={`ml-2 rounded-full border border-[#13172b] px-2 py-0.5 text-[11px] font-extrabold ${
                    item.highlight
                      ? 'bg-[#ff6b35] text-white'
                      : 'bg-white text-[#13172b] dark:border-[#2e3866] dark:bg-[#13172b] dark:text-[#fbf5e8]'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Account & Logout */}
      <div className="border-t-2 border-[#13172b] p-3 dark:border-[#2e3866]">
        {(!collapsed || isMobile) && userEmail && (
          <div className="mb-2 rounded-xl border-2 border-[#13172b] bg-[#efe3ca] px-2.5 py-2 dark:border-[#2e3866] dark:bg-[#13172b]">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#262c47] dark:text-[#c4b5fd]">
              Signed in as
            </p>
            <p className="truncate text-xs font-bold text-[#13172b] dark:text-[#fbf5e8]">
              {userEmail}
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={onSignOut}
          title={collapsed && !isMobile ? `Logout (${userEmail || ''})` : 'Sign out'}
          className={`toon-btn flex w-full items-center gap-2.5 rounded-xl bg-[#fee2e2] px-3 py-2 text-sm font-extrabold text-[#991b1b] hover:bg-[#fecaca] dark:bg-[#3f1620] dark:text-[#fca5a5] dark:hover:bg-[#5c1f2e] ${
            collapsed && !isMobile ? 'justify-center px-0' : ''
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden shrink-0 transition-all duration-200 lg:block ${
          collapsed ? 'w-[74px]' : 'w-64'
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#13172b]/60 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 h-full w-72 max-w-[85vw]">
            {sidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
