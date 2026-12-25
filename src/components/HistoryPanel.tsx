import React, { useRef } from 'react';
import { Clock, Download, RotateCcw, Trash2, Upload } from 'lucide-react';
import type { SavedSnapshot } from '../lib/storage';

interface HistoryPanelProps {
  history: SavedSnapshot[];
  onRestore: (snapshot: SavedSnapshot) => void;
  onDelete: (id: string) => void;
  onExportJson: () => void;
  onImportJson: (raw: string) => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  history,
  onRestore,
  onDelete,
  onExportJson,
  onImportJson,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <section className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Local Saved History &amp; Backup
          </h2>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {history.length} saved
          </span>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Upload className="h-3.5 w-3.5" />
            Import JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleFile}
            className="hidden"
          />
        </div>
      </div>

      {history.length === 0 ? (
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          Everything stays private in your browser. Click <strong>Save</strong> in any calculator
          tab to store scenarios here and compare rates side by side.
        </p>
      ) : (
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {history.map((snap) => (
            <div
              key={snap.id}
              className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                    {snap.tab}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {new Date(snap.savedAt).toLocaleDateString('en-US')}
                  </span>
                </div>
                <p className="mt-1 truncate text-xs font-semibold text-slate-900 dark:text-white">
                  {snap.headline}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => onRestore(snap)}
                  title="Restore snapshot"
                  aria-label="Restore snapshot"
                  className="rounded-md p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-500/15"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(snap.id)}
                  title="Delete snapshot"
                  aria-label="Delete snapshot"
                  className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
