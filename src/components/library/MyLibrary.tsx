import { useRef, useState } from 'react';
import {
  Star,
  Download,
  Upload,
  Trash2,
  FlaskConical,
  FileText,
  Layers,
  StickyNote,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import type { MRIProtocol, PhysicsParams, UserLibraryState } from '@/types/mri';
import { PULSE_SEQUENCES } from '@/data/sequences';
import { REGION_META } from '@/data/protocols';

interface MyLibraryProps {
  library: UserLibraryState;
  allProtocols: MRIProtocol[];
  onOpenProtocol: (id: string) => void;
  onOpenSequence: (id: string) => void;
  onOpenLabPreset: (params: PhysicsParams, name: string) => void;
  onDeleteCustomProtocol: (id: string) => void;
  onDeleteLabPreset: (id: string) => void;
  onExportJson: () => string;
  onImportJson: (raw: string) => { ok: boolean; message: string };
}

export function MyLibrary({
  library,
  allProtocols,
  onOpenProtocol,
  onOpenSequence,
  onOpenLabPreset,
  onDeleteCustomProtocol,
  onDeleteLabPreset,
  onExportJson,
  onImportJson,
}: MyLibraryProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<{ ok: boolean; message: string } | null>(null);

  const bookmarkedProtocols = allProtocols.filter((p) =>
    library.bookmarkedProtocols.includes(p.id)
  );
  const bookmarkedSequences = PULSE_SEQUENCES.filter((s) =>
    library.bookmarkedSequences.includes(s.id)
  );
  const notedProtocols = allProtocols.filter((p) => Boolean(library.protocolNotes[p.id]?.trim()));

  const handleDownloadExport = () => {
    const json = onExportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mri-department-library-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = onImportJson(String(reader.result ?? ''));
      setImportStatus(result);
      setTimeout(() => setImportStatus(null), 4000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Thư viện Khoa & Dữ liệu Cá nhân
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Toàn bộ quy trình tùy biến, ghi chú phòng máy, mục yêu thích và Preset Parameter Lab được lưu trên máy trạm này (LocalStorage).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#0f1724] border border-slate-200 dark:border-[#1e2d42] text-slate-700 dark:text-slate-200 hover:border-cyan-500/50"
          >
            <Upload className="w-3.5 h-3.5 text-cyan-500" /> Nhập JSON
          </button>
          <button
            type="button"
            onClick={handleDownloadExport}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950"
          >
            <Download className="w-3.5 h-3.5" /> Xuất JSON chia sẻ khoa
          </button>
        </div>
      </div>

      {importStatus && (
        <div
          className={`rounded-xl px-4 py-3 text-xs font-semibold flex items-center gap-2 border ${
            importStatus.ok
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-500'
          }`}
        >
          {importStatus.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {importStatus.message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Custom Protocols */}
        <div className="rounded-2xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <FileText className="w-4 h-4 text-purple-400" />
            Quy trình tùy chỉnh của Khoa ({library.customProtocols.length})
          </div>
          {library.customProtocols.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              Chưa có quy trình tùy chỉnh nào. Hãy vào mục <strong>Quy trình chụp</strong> và nhấn <em>"Tạo Quy trình Khoa"</em> hoặc <em>"Nhân bản cho Khoa"</em>.
            </p>
          ) : (
            <div className="space-y-2">
              {library.customProtocols.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 dark:bg-[#0b1220] border border-slate-200 dark:border-[#1a2639]"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProtocol(p.id)}
                    className="text-left flex-1 min-w-0"
                  >
                    <div className="text-xs font-bold text-slate-900 dark:text-white hover:text-cyan-400 truncate">
                      {p.titleVi}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {REGION_META[p.region].shortLabel} • {p.coreSequences.length} chuỗi xung
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteCustomProtocol(p.id)}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10"
                    title="Xóa"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Saved Parameter Lab Presets */}
        <div className="rounded-2xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <FlaskConical className="w-4 h-4 text-cyan-400" />
            Bộ thông số Parameter Lab đã lưu ({library.savedLabPresets.length})
          </div>
          {library.savedLabPresets.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              Chưa có cấu hình nào được lưu. Bạn có thể lưu các bộ thông số tối ưu cho máy 1.5T/3.0T ngay trong <strong>Parameter Lab</strong>.
            </p>
          ) : (
            <div className="space-y-2">
              {library.savedLabPresets.map((sp) => (
                <div
                  key={sp.id}
                  className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 dark:bg-[#0b1220] border border-slate-200 dark:border-[#1a2639]"
                >
                  <button
                    type="button"
                    onClick={() => onOpenLabPreset(sp.params, sp.name)}
                    className="text-left flex-1 min-w-0"
                  >
                    <div className="text-xs font-bold text-slate-900 dark:text-white hover:text-cyan-400 truncate">
                      {sp.name}
                    </div>
                    <div className="text-[11px] font-mono-num text-slate-500">
                      {sp.params.fieldStrength.toFixed(1)}T {sp.params.family} • TR {sp.params.tr} / TE {sp.params.te} • FOV {sp.params.fovFreq}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteLabPreset(sp.id)}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10"
                    title="Xóa"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bookmarked Protocols & Sequences */}
        <div className="rounded-2xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            Mục Yêu thích ({bookmarkedProtocols.length + bookmarkedSequences.length})
          </div>
          {bookmarkedProtocols.length === 0 && bookmarkedSequences.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              Bấm biểu tượng ngôi sao ★ trên bất kỳ Quy trình hoặc Chuỗi xung nào để ghim vào đây.
            </p>
          ) : (
            <div className="space-y-2">
              {bookmarkedProtocols.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onOpenProtocol(p.id)}
                  className="w-full text-left p-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1220] hover:border-cyan-500/50 border border-slate-200 dark:border-[#1a2639] flex items-center justify-between"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">{p.titleVi}</div>
                    <div className="text-[11px] text-slate-500">Quy trình • {REGION_META[p.region].shortLabel}</div>
                  </div>
                </button>
              ))}
              {bookmarkedSequences.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onOpenSequence(s.id)}
                  className="w-full text-left p-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1220] hover:border-cyan-500/50 border border-slate-200 dark:border-[#1a2639] flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <Layers className="w-3.5 h-3.5 text-cyan-400" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">{s.code} — {s.nameVi}</div>
                      <div className="text-[11px] text-slate-500">Chuỗi xung MRI</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Department Notes */}
        <div className="rounded-2xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <StickyNote className="w-4 h-4 text-emerald-400" />
            Ghi chú phòng máy đang lưu ({notedProtocols.length})
          </div>
          {notedProtocols.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              Chưa có ghi chú nào. Bạn có thể thêm ghi chú riêng của phòng máy ở cuối mỗi trang Chi tiết Quy trình.
            </p>
          ) : (
            <div className="space-y-2">
              {notedProtocols.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onOpenProtocol(p.id)}
                  className="w-full text-left p-3 rounded-xl bg-slate-50 dark:bg-[#0b1220] hover:border-cyan-500/50 border border-slate-200 dark:border-[#1a2639]"
                >
                  <div className="text-xs font-bold text-cyan-600 dark:text-cyan-400">{p.titleVi}</div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                    {library.protocolNotes[p.id]}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
