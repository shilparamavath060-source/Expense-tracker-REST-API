/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { STEPS_DATA } from '../data';
import { Copy, Check, FileCode, HardDriveDownload, Sparkles, FolderSync, Settings } from 'lucide-react';

export const CodeExporter: React.FC = () => {
  const [selectedFileIdx, setSelectedFileIdx] = useState(0);
  const [copiedMap, setCopiedMap] = useState<Record<string, boolean>>({});

  // Flatten all files from steps
  const allFiles = STEPS_DATA.flatMap((step) =>
    step.codeFiles.map((file) => ({
      ...file,
      stepTitle: step.title,
      stepBadge: step.badge,
    }))
  );

  const activeFile = allFiles[selectedFileIdx] || allFiles[0];

  const handleCopyFileContent = (content: string, filename: string) => {
    navigator.clipboard.writeText(content);
    setCopiedMap(prev => ({ ...prev, [filename]: true }));
    setTimeout(() => {
      setCopiedMap(prev => ({ ...prev, [filename]: false }));
    }, 2000);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col lg:flex-row h-full">
      {/* File browser tree column */}
      <div className="w-full lg:w-1/3 bg-slate-50 border-r border-slate-200 p-4 flex flex-col justify-between">
        <div>
          <div className="border-b border-slate-200 pb-2.5 mb-3">
            <h3 className="font-sans font-bold text-slate-800 text-sm flex items-center gap-1.5">
              <FolderSync className="w-4 h-4 text-green-700" />
              Project File Exporter
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Copy complete Java and config assets for immediate local compilation.
            </p>
          </div>

          <div className="space-y-1.5 overflow-y-auto max-h-[380px] pr-1.5 custom-scrollbar">
            {allFiles.map((file, index) => (
              <button
                key={index}
                onClick={() => setSelectedFileIdx(index)}
                className={`w-full text-left p-2.5 rounded-lg border text-xs transition-all flex items-start gap-2.5 ${
                  selectedFileIdx === index
                    ? 'bg-green-50 border-green-200 shadow-sm text-green-900 font-medium'
                    : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-700 font-medium'
                }`}
              >
                <FileCode className={`w-4 h-4 shrink-0 mt-0.5 ${
                  selectedFileIdx === index ? 'text-green-700' : 'text-slate-400'
                }`} />
                <div className="flex-1 min-w-0">
                  <div className="font-bold font-mono text-[11px] truncate">{file.name}</div>
                  <div className="text-[10px] text-slate-500 font-sans mt-0.5 truncate">{file.filepath}</div>
                  <span className="inline-block mt-1 font-sans text-[9px] font-bold bg-slate-200/50 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200/40 uppercase">
                    {file.stepBadge}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-200 flex flex-col gap-2">
          {/* Quick instructions */}
          <div className="flex items-start gap-1.5 p-2 bg-green-50/20 rounded border border-green-100/30 text-[10px] text-slate-600">
            <Sparkles className="w-3.5 h-3.5 text-green-600 shrink-0 mt-0.5 animate-pulse" />
            <p className="font-sans leading-relaxed">
              These files represent a production-ready, security-gated Spring Boot REST implementation. Perfect for adding to your GitHub portfolio!
            </p>
          </div>
        </div>
      </div>

      {/* Code Editor block */}
      <div className="flex-1 bg-slate-900 p-5 flex flex-col justify-between min-w-0">
        <div>
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
            <div className="min-w-0">
              <span className="text-[10px] text-emerald-400 font-mono tracking-wider font-extrabold uppercase">
                Active Code Template:
              </span>
              <h4 className="font-mono text-xs font-bold text-slate-200 truncate pr-2 mt-0.5">
                {activeFile.name}
              </h4>
            </div>

            <button
              onClick={() => handleCopyFileContent(activeFile.content, activeFile.name)}
              className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-850 text-slate-200 hover:text-emerald-400 rounded-md text-xs font-sans transition flex items-center gap-1.5 shrink-0"
            >
              {copiedMap[activeFile.name] ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400 font-medium">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Content</span>
                </>
              )}
            </button>
          </div>

          <div className="bg-slate-950 font-mono text-[11px] text-slate-300 p-4 rounded-lg border border-slate-800 max-h-[380px] overflow-auto select-text leading-relaxed custom-scrollbar shadow-inner">
            <pre>{activeFile.content}</pre>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-800 text-[10px] font-mono text-slate-500 flex items-center justify-between flex-wrap gap-2">
          <span>Target Directory: {activeFile.filepath}</span>
          <span>Syntax: {activeFile.language.toUpperCase()}</span>
        </div>
      </div>
    </div>
  );
};
