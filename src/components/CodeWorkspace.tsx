/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Step } from '../types';
import { Copy, Check, FileCode, FolderOpen, Search, Info } from 'lucide-react';

interface CodeWorkspaceProps {
  step: Step;
}

export const CodeWorkspace: React.FC<CodeWorkspaceProps> = ({ step }) => {
  const [activeFileIdx, setActiveFileIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const currentFile = step.codeFiles[activeFileIdx] || step.codeFiles[0];

  const handleCopy = () => {
    if (!currentFile) return;
    navigator.clipboard.writeText(currentFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (step.codeFiles.length === 0) {
    return (
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center text-slate-500 italic max-h-[400px]">
        No specific code snippets needed for this plan phase. Refer to Step objectives!
      </div>
    );
  }

  // Highlight search keywords (simplified)
  const codeLines = currentFile.content.split('\n');

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg flex flex-col h-full min-h-[400px]">
      {/* File Workspace Tabs */}
      <div className="bg-slate-950 px-4 py-2 flex items-center justify-between border-b border-slate-800 flex-wrap gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <FolderOpen className="w-4 h-4 text-emerald-400 shrink-0" />
          {step.codeFiles.map((file, index) => (
            <button
              key={index}
              onClick={() => {
                setActiveFileIdx(index);
                setSearchTerm('');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-mono text-xs transition-colors shrink-0 ${
                activeFileIdx === index
                  ? 'bg-slate-850 text-emerald-400 border border-slate-800'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>{file.name}</span>
            </button>
          ))}
        </div>

        {/* Action Triggers */}
        <div className="flex items-center gap-2">
          {/* Quick copy */}
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 text-xs text-slate-300 hover:text-emerald-400 bg-slate-800 hover:bg-slate-850 px-3 py-1.5 rounded-md border border-slate-700 transition"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400 font-medium">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Code</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Directory Location Tag */}
      <div className="bg-slate-950/40 px-4 py-1.5 border-b border-slate-800/60 flex items-center justify-between text-[11px] font-mono text-slate-400">
        <div className="flex items-center gap-1.5">
          <span className="text-slate-500">Path:</span>
          <span>{currentFile.filepath}</span>
        </div>
        <span className="text-slate-500 uppercase text-[9px]">
          {currentFile.language}
        </span>
      </div>

      {/* Dynamic Java / Properties / Code Content code lines */}
      <div className="flex-1 overflow-auto bg-slate-950/80 p-4 font-mono text-xs text-slate-300 select-text leading-relaxed custom-scrollbar max-h-[480px]">
        <table className="w-full border-collapse">
          <tbody>
            {codeLines.map((line, idx) => (
              <tr key={idx} className="hover:bg-slate-900/30">
                {/* Line number */}
                <td className="w-8 text-[10px] text-slate-600 border-r border-slate-900 pr-3 text-right select-none font-sans">
                  {idx + 1}
                </td>
                {/* Code segment */}
                <td className="pl-4 whitespace-pre whitespace-pre-wrap select-text">
                  {line}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Tips / Spring Framework details */}
      <div className="bg-slate-950 px-4 py-3 border-t border-slate-800 flex items-start gap-2 text-xs">
        <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <p className="text-slate-400 leading-relaxed font-sans">
          <span className="text-slate-200 font-semibold font-sans">Spring Guide:</span> This file provides essential declarations for <span className="text-emerald-400 font-mono font-bold text-[11px]">{step.badge}</span>. Paste this into your IDE container inside the indicated directory path.
        </p>
      </div>
    </div>
  );
};
