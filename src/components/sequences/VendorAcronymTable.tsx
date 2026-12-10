import { useMemo, useState } from 'react';
import { Search, Building2 } from 'lucide-react';
import { VENDOR_ACRONYMS } from '@/data/sequences';

export function VendorAcronymTable() {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const categories = useMemo(() => {
    const set = new Set(VENDOR_ACRONYMS.map((v) => v.category));
    return ['all', ...Array.from(set)];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VENDOR_ACRONYMS.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.genericName.toLowerCase().includes(q) ||
        item.siemens.toLowerCase().includes(q) ||
        item.ge.toLowerCase().includes(q) ||
        item.philips.toLowerCase().includes(q) ||
        item.canon.toLowerCase().includes(q) ||
        item.clinicalRole.toLowerCase().includes(q)
      );
    });
  }, [query, categoryFilter]);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nhập tên hãng bất kỳ (VD: SPACE, CUBE, VIBE, LAVA, PROPELLER, SENSE...)"
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-[#243650] bg-slate-50 dark:bg-[#080d16] text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <Building2 className="w-4 h-4 text-cyan-500 shrink-0" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-slate-200 dark:border-[#243650] bg-slate-50 dark:bg-[#080d16] px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          >
            <option value="all">Tất cả nhóm kỹ thuật ({VENDOR_ACRONYMS.length})</option>
            {categories
              .filter((c) => c !== 'all')
              .map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
          </select>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#1e2d42] bg-slate-50 dark:bg-[#0b1220] text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3 px-3.5">Kỹ thuật chung</th>
                <th className="py-3 px-3.5 text-cyan-600 dark:text-cyan-400">Siemens</th>
                <th className="py-3 px-3.5 text-indigo-600 dark:text-indigo-400">GE HealthCare</th>
                <th className="py-3 px-3.5 text-emerald-600 dark:text-emerald-400">Philips</th>
                <th className="py-3 px-3.5 text-amber-600 dark:text-amber-400">Canon (Toshiba)</th>
                <th className="py-3 px-3.5">Ứng dụng lâm sàng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#172336]">
              {filtered.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50 dark:hover:bg-[#131e30] transition-colors"
                >
                  <td className="py-3 px-3.5">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      {item.genericName}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{item.category}</div>
                  </td>
                  <td className="py-3 px-3.5 font-mono-num font-semibold text-cyan-700 dark:text-cyan-300">
                    {item.siemens}
                  </td>
                  <td className="py-3 px-3.5 font-mono-num font-semibold text-indigo-700 dark:text-indigo-300">
                    {item.ge}
                  </td>
                  <td className="py-3 px-3.5 font-mono-num font-semibold text-emerald-700 dark:text-emerald-300">
                    {item.philips}
                  </td>
                  <td className="py-3 px-3.5 font-mono-num font-semibold text-amber-700 dark:text-amber-300">
                    {item.canon}
                  </td>
                  <td className="py-3 px-3.5 text-slate-600 dark:text-slate-300 max-w-xs leading-relaxed">
                    {item.clinicalRole}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="p-8 text-center text-xs text-slate-500">
            Không tìm thấy thuật ngữ phù hợp với "{query}".
          </div>
        )}
      </div>
    </div>
  );
}
