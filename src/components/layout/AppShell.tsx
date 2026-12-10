import {
  FileText,
  Layers,
  FlaskConical,
  Bookmark,
  Search,
  Sun,
  Moon,
  Radio,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export type MainTab = 'protocols' | 'sequences' | 'lab' | 'library';

interface AppShellProps {
  activeTab: MainTab;
  isDark: boolean;
  libraryCount: number;
  protocolCount: number;
  onTabChange: (tab: MainTab) => void;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: MainTab;
  label: string;
  mobileLabel: string;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'protocols', label: 'Quy trình chụp', mobileLabel: 'Quy trình', sub: '6 vùng giải phẫu', icon: FileText },
  { id: 'sequences', label: 'Chuỗi xung & Hãng', mobileLabel: 'Chuỗi xung', sub: '14 xung + 4 hãng', icon: Layers },
  { id: 'lab', label: 'Parameter Lab', mobileLabel: 'Lab MRI', sub: 'Mô phỏng Vật lý MRI', icon: FlaskConical },
  { id: 'library', label: 'Thư viện Khoa', mobileLabel: 'Thư viện', sub: 'Lưu trữ & JSON', icon: Bookmark },
];

export function AppShell({
  activeTab,
  isDark,
  libraryCount,
  protocolCount,
  onTabChange,
  onToggleTheme,
  onOpenSearch,
  children,
}: AppShellProps) {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 dark:bg-[#080d16] text-slate-900 dark:text-slate-100">
      {/* Desktop Left Workstation Rail */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 border-r border-slate-200 dark:border-[#1a2639] bg-white dark:bg-[#0b1220]">
        <div className="px-5 py-5 border-b border-slate-200 dark:border-[#1a2639]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-slate-950 shadow-md shadow-cyan-500/20">
              <Radio className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                MRI Assistant
              </div>
              <div className="text-[10px] font-mono-num uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                PACS • CONSOLE GUIDE
              </div>
            </div>
          </div>

          {/* Search Trigger */}
          <button
            type="button"
            onClick={onOpenSearch}
            className="mt-4 w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-[#1e2d42] bg-slate-50 dark:bg-[#080d16] text-xs text-slate-500 hover:border-cyan-500/50 transition-colors"
          >
            <span className="inline-flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-cyan-500" /> Tra cứu nhanh...
            </span>
            <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono-num bg-slate-200/70 dark:bg-[#152033] text-slate-600 dark:text-slate-300">
              Ctrl K
            </kbd>
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={cn(
                  'w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-left transition-all',
                  active
                    ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#131e30] border border-transparent'
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className={cn('w-4 h-4 shrink-0', active ? 'text-cyan-500' : 'text-slate-400')} />
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{item.label}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      {item.id === 'protocols' ? `${protocolCount} quy trình` : item.sub}
                    </div>
                  </div>
                </div>
                {item.id === 'library' && libraryCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono-num font-bold bg-cyan-500 text-slate-950">
                    {libraryCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-[#1a2639] space-y-3">
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-slate-200 dark:border-[#1e2d42] bg-slate-50 dark:bg-[#080d16] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-cyan-500/50 transition-colors"
          >
            <span className="inline-flex items-center gap-2">
              {isDark ? <Moon className="w-3.5 h-3.5 text-cyan-400" /> : <Sun className="w-3.5 h-3.5 text-amber-500" />}
              {isDark ? 'Chế độ PACS Tối' : 'Chế độ Lâm sàng Sáng'}
            </span>
            <span className="text-[10px] text-slate-400">Đổi</span>
          </button>

          <div className="text-[10px] text-slate-500 leading-relaxed">
            Hỗ trợ KTV & BS Chẩn đoán Hình ảnh. Lưu trữ hoàn toàn nội bộ (Offline-ready).
          </div>
        </div>
      </aside>

      {/* Mobile / Tablet Top Header */}
      <header className="no-print lg:hidden sticky top-0 z-30 border-b border-slate-200 dark:border-[#1a2639] bg-white/95 dark:bg-[#0b1220]/95 backdrop-blur px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-slate-950">
              <Radio className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                MRI Assistant
              </div>
              <div className="text-[9px] font-mono-num text-cyan-500 uppercase">PACS Guide</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenSearch}
              className="p-2 rounded-lg border border-slate-200 dark:border-[#1e2d42] text-slate-600 dark:text-slate-300"
              aria-label="Tìm kiếm nhanh"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              className="p-2 rounded-lg border border-slate-200 dark:border-[#1e2d42] text-slate-600 dark:text-slate-300"
              aria-label="Đổi giao diện sáng tối"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-cyan-500" />}
            </button>
          </div>
        </div>

        {/* Mobile Tab Strip */}
        <div className="grid grid-cols-4 gap-1 mt-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={cn(
                  'flex flex-col items-center justify-center py-1.5 px-1 rounded-lg text-[10px] font-semibold transition-all',
                  active
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#131e30]'
                )}
              >
                <Icon className="w-3.5 h-3.5 mb-0.5" />
                <span className="truncate max-w-full">{item.mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 lg:pl-64 min-w-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">{children}</div>
      </main>
    </div>
  );
}
