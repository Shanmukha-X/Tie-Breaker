import React, { useState } from 'react';
import { Table, Plus, Trash2, Edit3, Check } from 'lucide-react';
import { Decision, ComparisonRow } from '../types';

interface ComparisonTableViewProps {
  decision: Decision;
  onUpdateDecision: (updated: Decision) => void;
}

export const ComparisonTableView: React.FC<ComparisonTableViewProps> = ({
  decision,
  onUpdateDecision,
}) => {
  const { options, comparisonMatrix } = decision;

  const [newFeatureName, setNewFeatureName] = useState('');
  const [newFeatureCat, setNewFeatureCat] = useState('General');
  const [editingRowIdx, setEditingRowIdx] = useState<number | null>(null);

  const handleAddFeature = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFeatureName.trim()) return;

    const initialValues: Record<string, string> = {};
    options.forEach((opt) => {
      initialValues[opt.id] = 'Standard';
    });

    const newRow: ComparisonRow = {
      feature: newFeatureName.trim(),
      category: newFeatureCat.trim() || 'General',
      values: initialValues,
    };

    onUpdateDecision({
      ...decision,
      comparisonMatrix: [...comparisonMatrix, newRow],
      updatedAt: new Date().toISOString(),
    });

    setNewFeatureName('');
  };

  const handleDeleteRow = (rowIdx: number) => {
    const updated = comparisonMatrix.filter((_, idx) => idx !== rowIdx);
    onUpdateDecision({
      ...decision,
      comparisonMatrix: updated,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleCellValueChange = (rowIdx: number, optId: string, value: string) => {
    const updatedMatrix = comparisonMatrix.map((row, idx) => {
      if (idx === rowIdx) {
        return {
          ...row,
          values: {
            ...row.values,
            [optId]: value,
          },
        };
      }
      return row;
    });

    onUpdateDecision({
      ...decision,
      comparisonMatrix: updatedMatrix,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-neutral-200 rounded-xl p-6 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-neutral-100 border border-neutral-200 text-neutral-900">
            <Table className="w-5 h-5 text-neutral-900" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-neutral-900">Side-by-Side Comparison Table</h3>
            <p className="text-xs text-neutral-500">Compare key attributes and feature parameters directly across options</p>
          </div>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-neutral-500 font-bold text-[11px] uppercase tracking-wider">
                <th className="py-4 px-5 min-w-[200px]">Feature / Attribute</th>
                <th className="py-4 px-4 min-w-[120px]">Category</th>
                {options.map((opt) => (
                  <th key={opt.id} className="py-4 px-5 min-w-[200px]">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: opt.color }} />
                      <span className="text-neutral-900 font-bold truncate">{opt.title}</span>
                    </div>
                  </th>
                ))}
                <th className="py-4 px-4 w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-neutral-800">
              {comparisonMatrix.length === 0 ? (
                <tr>
                  <td colSpan={options.length + 3} className="py-8 text-center text-neutral-400 text-xs italic">
                    No comparison rows generated yet. Add custom features below.
                  </td>
                </tr>
              ) : (
                comparisonMatrix.map((row, rowIdx) => (
                  <tr key={rowIdx} className="hover:bg-neutral-50/50 transition-colors">
                    {/* Feature Name */}
                    <td className="py-4 px-5 font-bold text-neutral-900 text-xs sm:text-sm">
                      {row.feature}
                    </td>

                    {/* Category Tag */}
                    <td className="py-4 px-4">
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-neutral-100 text-neutral-600 border border-neutral-200">
                        {row.category || 'General'}
                      </span>
                    </td>

                    {/* Option Values */}
                    {options.map((opt) => {
                      const val = row.values[opt.id] || '—';
                      return (
                        <td key={opt.id} className="py-4 px-5 text-xs text-neutral-800">
                          <input
                            type="text"
                            value={val}
                            onChange={(e) => handleCellValueChange(rowIdx, opt.id, e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-neutral-50/60 hover:bg-neutral-50 border border-neutral-200/80 focus:border-neutral-900 text-xs text-neutral-900 focus:outline-none transition-colors"
                          />
                        </td>
                      );
                    })}

                    {/* Delete Action */}
                    <td className="py-4 px-4 text-right">
                      <button
                        onClick={() => handleDeleteRow(rowIdx)}
                        className="p-1.5 text-neutral-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                        title="Delete Row"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Add Feature Row Form */}
        <form onSubmit={handleAddFeature} className="p-4 border-t border-neutral-200 bg-neutral-50 flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={newFeatureName}
            onChange={(e) => setNewFeatureName(e.target.value)}
            placeholder="Add new comparison attribute (e.g. Monthly Expense, Upfront Risk, Time Commitment)..."
            className="flex-1 min-w-[240px] px-3.5 py-2 rounded-lg bg-white border border-neutral-200 text-neutral-900 text-xs placeholder-neutral-400 focus:outline-none focus:border-neutral-900"
          />

          <input
            type="text"
            value={newFeatureCat}
            onChange={(e) => setNewFeatureCat(e.target.value)}
            placeholder="Category (e.g. Financial)"
            className="w-36 px-3.5 py-2 rounded-lg bg-white border border-neutral-200 text-neutral-900 text-xs placeholder-neutral-400 focus:outline-none focus:border-neutral-900"
          />

          <button
            type="submit"
            disabled={!newFeatureName.trim()}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-xs transition-colors disabled:opacity-50"
          >
            <Plus className="w-4 h-4" /> Add Attribute
          </button>
        </form>
      </div>
    </div>
  );
};
