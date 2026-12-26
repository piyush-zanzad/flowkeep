import {
  Bell,
  BellOff,
  BellRing,
  Box,
  FileText,
  GitBranch,
  Menu,
  Moon,
  Search,
  Sun,
  Workflow,
  X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function TopBar({
  onOpenMobileMenu,
  searchQuery,
  onSearchChange,
  onCreateNote,
  notificationPermission,
  onRequestNotificationPermission,
}) {
  const { theme, toggleTheme, cityBackdrop, toggleCityBackdrop } = useTheme();

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b-2 border-[#13172b] bg-[#fbf5e8]/95 px-4 backdrop-blur-md dark:border-[#2e3866] dark:bg-[#1b2240]/95 sm:px-6">
      {/* Left: Mobile Menu + Search */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="toon-btn inline-flex rounded-xl bg-white p-2 text-[#13172b] dark:bg-[#13172b] dark:text-[#fbf5e8] lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#262c47] dark:text-[#c4b5fd]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search notes, tags, flowcharts, diagrams..."
            aria-label="Search notes"
            className="w-full rounded-xl border-2 border-[#13172b] bg-white py-2 pl-9 pr-8 text-sm font-medium text-[#13172b] placeholder-slate-400 transition focus:bg-[#cffafe]/35 focus:outline-none dark:border-[#2e3866] dark:bg-[#13172b] dark:text-[#fbf5e8] dark:placeholder-slate-500 dark:focus:border-[#22d3ee]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-[#13172b] dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Right: Quick Create + 3D Backdrop Toggle + Notification + Theme */}
      <div className="flex items-center gap-2">
        <div className="hidden items-center gap-1.5 xl:flex">
          <button
            type="button"
            onClick={() => onCreateNote('text')}
            className="toon-btn inline-flex items-center gap-1.5 rounded-xl bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#13172b] hover:bg-[#cffafe] dark:bg-[#13172b] dark:text-[#fbf5e8] dark:hover:bg-[#262c47]"
          >
            <FileText className="h-3.5 w-3.5 text-[#2563eb] dark:text-[#67e8f9]" />
            + Note
          </button>
          <button
            type="button"
            onClick={() => onCreateNote('canvas')}
            className="toon-btn inline-flex items-center gap-1.5 rounded-xl bg-[#ccfbf1] px-2.5 py-1.5 text-xs font-extrabold text-[#13172b] hover:bg-[#99f6e4] dark:bg-[#113b38] dark:text-[#5eead4]"
          >
            <Workflow className="h-3.5 w-3.5" />
            + Flowchart
          </button>
          <button
            type="button"
            onClick={() => onCreateNote('mermaid')}
            className="toon-btn inline-flex items-center gap-1.5 rounded-xl bg-[#ede9fe] px-2.5 py-1.5 text-xs font-extrabold text-[#13172b] hover:bg-[#ddd6fe] dark:bg-[#271f4d] dark:text-[#c4b5fd]"
          >
            <GitBranch className="h-3.5 w-3.5" />
            + Mermaid
          </button>
        </div>

        {/* Toggle 3D City Backdrop */}
        <button
          type="button"
          onClick={toggleCityBackdrop}
          title={cityBackdrop ? 'Hide 3D City backdrop' : 'Show 3D City backdrop'}
          className={`toon-btn inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-extrabold ${
            cityBackdrop
              ? 'bg-[#67e8f9] text-[#13172b] dark:bg-[#2563eb] dark:text-white'
              : 'bg-white text-[#13172b] dark:bg-[#13172b] dark:text-[#c4b5fd]'
          }`}
        >
          <Box className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">3D City</span>
        </button>

        {/* Browser Notification Permission Button */}
        {notificationPermission !== 'unsupported' && (
          <button
            type="button"
            onClick={onRequestNotificationPermission}
            title={
              notificationPermission === 'granted'
                ? 'Desktop reminder alerts enabled'
                : notificationPermission === 'denied'
                  ? 'Desktop notifications blocked in browser settings'
                  : 'Enable desktop reminder notifications'
            }
            className={`toon-btn inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-extrabold ${
              notificationPermission === 'granted'
                ? 'bg-[#5eead4] text-[#13172b]'
                : notificationPermission === 'denied'
                  ? 'bg-slate-200 text-slate-600 dark:bg-[#262c47] dark:text-slate-300'
                  : 'bg-[#ffedd5] text-[#13172b] hover:bg-[#fed7aa] dark:bg-[#ff6b35] dark:text-white'
            }`}
          >
            {notificationPermission === 'granted' ? (
              <BellRing className="h-3.5 w-3.5" />
            ) : notificationPermission === 'denied' ? (
              <BellOff className="h-3.5 w-3.5" />
            ) : (
              <Bell className="h-3.5 w-3.5" />
            )}
            <span className="hidden md:inline">
              {notificationPermission === 'granted'
                ? 'Alerts On'
                : notificationPermission === 'denied'
                  ? 'Blocked'
                  : 'Enable Alerts'}
            </span>
          </button>
        )}

        {/* Light / Dark Mode Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to Daylight Plaza mode' : 'Switch to Midnight Metro mode'}
          title={theme === 'dark' ? 'Daylight Plaza mode' : 'Midnight Metro mode'}
          className="toon-btn inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#13172b] hover:bg-[#c4b5fd] dark:bg-[#13172b] dark:text-[#fbf5e8] dark:hover:bg-[#2563eb]"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4 text-[#ff6b35]" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}
