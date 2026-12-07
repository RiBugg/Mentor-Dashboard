import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Upload, AlertTriangle, CheckCircle2, FileSpreadsheet, ArrowRight } from 'lucide-react';
import { parseExcelWorkbook, ParseResult } from '../../utils/excelParser';

export const ImportModal: React.FC = () => {
  const {
    importModalOpen,
    setImportModalOpen,
    commitImportedData
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [parsing, setParsing] = useState(false);
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [fileName, setFileName] = useState<string>('');

  if (!importModalOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setParsing(true);
    try {
      const result = await parseExcelWorkbook(file);
      setParseResult(result);
    } catch (err: any) {
      alert(`Error parsing workbook: ${err.message || err}`);
    } finally {
      setParsing(false);
    }
  };

  const handleCommit = () => {
    if (!parseResult) return;
    commitImportedData(parseResult.mentors, parseResult.projects);
    setImportModalOpen(false);
    setParseResult(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-3xl rounded-2xl border border-border-light dark:border-border-dark bg-white dark:bg-panel-dark shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-border-light dark:border-border-dark flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-amber-500/15 text-amber-400 flex items-center justify-center font-bold">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100">
                Excel Importer & Normalizer
              </h3>
              <p className="text-xs text-slate-400">
                Parses mentor sheets, co-mentorships, sessions & flags warnings
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setImportModalOpen(false);
              setParseResult(null);
            }}
            className="p-1 rounded-full text-slate-400 hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          
          {/* Upload Dropzone */}
          {!parseResult && (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="p-8 border-2 border-dashed border-border-light dark:border-border-dark hover:border-accent-blue rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-colors text-center space-y-2 bg-slate-50 dark:bg-slate-900/40"
            >
              <FileSpreadsheet className="w-10 h-10 text-accent-blue animate-bounce" />
              <div className="font-semibold text-sm text-slate-700 dark:text-slate-200">
                Click to upload Mentor accountability Dashboard (.xlsx)
              </div>
              <p className="text-slate-400 text-xs max-w-sm">
                Runs Section 6 normalization: header alignment, session regex extraction, RahulBeena split & Advika Singhal co-mentoring merge.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx, .xls"
                onChange={handleFileChange}
                className="hidden"
              />
              {parsing && (
                <div className="font-mono text-accent-blue font-bold pt-2">
                  Parsing workbook sheets...
                </div>
              )}
            </div>
          )}

          {/* Preview + Warnings Screen */}
          {parseResult && (
            <div className="space-y-4">
              
              {/* Summary Stats Pill Box */}
              <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 grid grid-cols-3 gap-2 text-center">
                <div>
                  <span className="text-[10.5px] uppercase font-mono text-slate-400 block">Mentors Found</span>
                  <span className="font-mono font-bold text-base text-emerald-400">
                    {parseResult.mentors.length}
                  </span>
                </div>
                <div>
                  <span className="text-[10.5px] uppercase font-mono text-slate-400 block">Projects (Unique)</span>
                  <span className="font-mono font-bold text-base text-emerald-400">
                    {parseResult.projects.length}
                  </span>
                </div>
                <div>
                  <span className="text-[10.5px] uppercase font-mono text-slate-400 block">Data Warnings</span>
                  <span className="font-mono font-bold text-base text-amber-400">
                    {parseResult.warnings.length}
                  </span>
                </div>
              </div>

              {/* Warnings and normalizations list */}
              <div className="space-y-2">
                <h4 className="font-mono uppercase tracking-wider text-[11px] text-slate-400 font-semibold flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  Warnings & Normalization Audit
                </h4>

                <div className="p-3 rounded-xl border border-border-light dark:border-border-dark bg-slate-50 dark:bg-slate-900/60 max-h-52 overflow-y-auto font-mono text-[11px] space-y-1 text-slate-600 dark:text-slate-300">
                  {parseResult.warnings.map((warn, idx) => (
                    <div key={idx} className="flex items-start gap-1.5 py-0.5">
                      <span className="text-amber-400">•</span>
                      <span>{warn}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sample Parsed Students */}
              <div className="space-y-2">
                <h4 className="font-mono uppercase tracking-wider text-[11px] text-slate-400 font-semibold">
                  Sample Extracted Projects
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {parseResult.projects.slice(0, 4).map(p => (
                    <div key={p.id} className="p-2.5 rounded-lg border border-border-light dark:border-border-dark bg-white dark:bg-panel-dark text-[11px] space-y-1">
                      <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-100">
                        <span>{p.studentName}</span>
                        <span className="font-mono text-accent-blue">{p.sessions.length} sessions</span>
                      </div>
                      <div className="text-slate-400 text-[10.5px]">
                        Mentors: {p.mentorIds.join(', ')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Footer */}
        {parseResult && (
          <div className="p-4 border-t border-border-light dark:border-border-dark flex items-center justify-between bg-slate-50 dark:bg-slate-900/80">
            <button
              onClick={() => setParseResult(null)}
              className="px-3 py-1.5 rounded-lg text-slate-400 hover:text-slate-200"
            >
              Choose another file
            </button>
            <button
              onClick={handleCommit}
              className="px-5 py-2 rounded-xl bg-accent-blue text-white font-semibold hover:bg-accent-blue/90 transition-colors shadow-md shadow-accent-blue/20 flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Commit & Import to Dashboard</span>
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
