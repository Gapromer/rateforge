import React, { useRef } from 'react';
import { Download, RotateCcw, Trash2, Upload } from 'lucide-react';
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
    <section className="no-print rf-panel p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <p className="rf-eyebrow">Local Storage</p>
          <h2 className="text-sm font-semibold text-[var(--ink)]">
            Saved History &amp; JSON Backup
          </h2>
          <span className="rf-mono text-[11px] text-[var(--ink-muted)]">({history.length})</span>
        </div>

        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={onExportJson}
            className="rf-btn-ghost inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium"
          >
            <Download className="h-3.5 w-3.5" />
            Export
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="rf-btn-ghost inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium"
          >
            <Upload className="h-3.5 w-3.5" />
            Import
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
        <p className="mt-2.5 text-xs text-[var(--ink-muted)]">
          Nothing saved yet. Click <strong>Save</strong> inside any calculator tab to store
          snapshots privately in this browser and compare them side by side.
        </p>
      ) : (
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {history.map((snap) => (
            <div
              key={snap.id}
              className="rf-well flex items-start justify-between gap-2 p-3"
            >
              <div className="min-w-0">
                <div className="rf-mono flex items-center gap-2 text-[10px] uppercase text-[var(--ink-muted)]">
                  <span>{snap.tab}</span>
                  <span>·</span>
                  <span>{new Date(snap.savedAt).toLocaleDateString('en-US')}</span>
                </div>
                <p className="rf-mono mt-1 truncate text-xs font-semibold text-[var(--ink)]">
                  {snap.headline}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => onRestore(snap)}
                  title="Restore snapshot"
                  aria-label="Restore snapshot"
                  className="rounded p-1 text-[var(--ink-muted)] hover:text-[var(--ink)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(snap.id)}
                  title="Delete snapshot"
                  aria-label="Delete snapshot"
                  className="rounded p-1 text-[var(--ink-muted)] hover:text-[var(--danger)]"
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
