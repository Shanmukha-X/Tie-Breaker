import React, { useState } from 'react';
import { X, History, Trash2, Copy, Check, FileDown, ArrowRight, Clock } from 'lucide-react';
import { Decision } from '../types';

interface SavedDecisionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedDecisions: Decision[];
  currentDecisionId?: string;
  onSelectDecision: (decision: Decision) => void;
  onDeleteDecision: (decisionId: string) => void;
}

export const SavedDecisionsModal: React.FC<SavedDecisionsModalProps> = ({
  isOpen,
  onClose,
  savedDecisions,
  currentDecisionId,
  onSelectDecision,
  onDeleteDecision,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopyReport = (decision: Decision) => {
    const winner = decision.options.find((o) => o.id === decision.aiVerdict?.winnerOptionId) || decision.options[0];

    const reportText = `THE TIEBREAKER REPORT
---------------------------
Decision Question: ${decision.title}
${decision.context ? `Context: ${decision.context}\n` : ''}
AI Winner Recommendation: ${winner?.title} (${decision.aiVerdict?.confidenceScore || 80}% Confidence)
Rationale: ${decision.aiVerdict?.summary || ''}

Options Evaluated:
${decision.options.map((o) => `- ${o.title}: Pros (+${o.pros.length}), Cons (-${o.cons.length})`).join('\n')}

Weighted Matrix Standings:
${decision.options.map((o) => {
  let scoreSum = 0;
  let wSum = 0;
  decision.criteria.forEach((c) => {
    scoreSum += (o.scores[c.id] || 5) * c.weight;
    wSum += c.weight;
  });
  const avg = wSum > 0 ? (scoreSum / wSum).toFixed(1) : '5.0';
  return `- ${o.title}: ${avg} / 10`;
}).join('\n')}

Generated with The Tiebreaker (AI Decision Assistant)`;

    navigator.clipboard.writeText(reportText);
    setCopiedId(decision.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportJSON = (decision: Decision) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(decision, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `tiebreaker_${decision.title.slice(0, 20).replace(/\s+/g, '_')}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-neutral-900/40 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white border border-neutral-200 rounded-2xl shadow-xl overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 bg-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-neutral-100 border border-neutral-200 text-neutral-900">
              <History className="w-5 h-5 text-neutral-800" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-neutral-900">Saved Decisions</h2>
              <p className="text-xs text-neutral-500">Access and export your past decision analyses</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {savedDecisions.length === 0 ? (
            <div className="text-center py-12 text-neutral-400 space-y-2">
              <Clock className="w-10 h-10 mx-auto text-neutral-300" />
              <p className="text-sm font-medium text-neutral-700">No saved decisions yet.</p>
              <p className="text-xs text-neutral-500">Create your first decision to save and compare trade-offs.</p>
            </div>
          ) : (
            savedDecisions.map((dec) => {
              const isActive = dec.id === currentDecisionId;
              const winner = dec.options.find((o) => o.id === dec.aiVerdict?.winnerOptionId) || dec.options[0];

              return (
                <div
                  key={dec.id}
                  className={`p-4 rounded-xl border transition-all ${
                    isActive
                      ? 'bg-neutral-100/80 border-neutral-300 shadow-xs'
                      : 'bg-neutral-50 border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <h3 className="font-bold text-sm text-neutral-900">{dec.title}</h3>
                      <p className="text-xs text-neutral-600 mt-0.5">
                        Winner: <span className="text-neutral-900 font-bold">{winner?.title}</span> • {dec.options.length} Choices
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleCopyReport(dec)}
                        className="p-1.5 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-200 rounded-lg transition-colors"
                        title="Copy text report to clipboard"
                      >
                        {copiedId === dec.id ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                      </button>

                      <button
                        onClick={() => handleExportJSON(dec)}
                        className="p-1.5 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-200 rounded-lg transition-colors"
                        title="Export JSON file"
                      >
                        <FileDown className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => onDeleteDecision(dec.id)}
                        className="p-1.5 text-neutral-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete decision"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-neutral-200 mt-2">
                    <span className="text-[10px] text-neutral-500 font-medium">
                      {new Date(dec.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                    </span>

                    {!isActive && (
                      <button
                        onClick={() => {
                          onSelectDecision(dec);
                          onClose();
                        }}
                        className="flex items-center gap-1 text-xs text-neutral-900 hover:text-neutral-700 font-bold"
                      >
                        <span>Load Analysis</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
