import React, { useState } from 'react';
import { ShieldCheck, AlertOctagon, TrendingUp, Zap, Plus, Trash2 } from 'lucide-react';
import { Decision, Option } from '../types';

interface SWOTMatrixViewProps {
  decision: Decision;
  onUpdateDecision: (updated: Decision) => void;
}

export const SWOTMatrixView: React.FC<SWOTMatrixViewProps> = ({
  decision,
  onUpdateDecision,
}) => {
  const { options } = decision;
  const [activeOptId, setActiveOptId] = useState<string>(options[0]?.id || '');

  // Custom addition states
  const [targetQuad, setTargetQuad] = useState<'strengths' | 'weaknesses' | 'opportunities' | 'threats'>('strengths');
  const [newItemText, setNewItemText] = useState('');

  const activeOption = options.find((o) => o.id === activeOptId) || options[0];

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemText.trim() || !activeOption) return;

    const updatedOptions = options.map((opt) => {
      if (opt.id === activeOption.id) {
        return {
          ...opt,
          swot: {
            ...opt.swot,
            [targetQuad]: [...opt.swot[targetQuad], newItemText.trim()],
          },
        };
      }
      return opt;
    });

    onUpdateDecision({
      ...decision,
      options: updatedOptions,
      updatedAt: new Date().toISOString(),
    });

    setNewItemText('');
  };

  const handleDeleteItem = (quadrant: keyof Option['swot'], itemIndex: number) => {
    if (!activeOption) return;

    const updatedOptions = options.map((opt) => {
      if (opt.id === activeOption.id) {
        return {
          ...opt,
          swot: {
            ...opt.swot,
            [quadrant]: opt.swot[quadrant].filter((_, idx) => idx !== itemIndex),
          },
        };
      }
      return opt;
    });

    onUpdateDecision({
      ...decision,
      options: updatedOptions,
      updatedAt: new Date().toISOString(),
    });
  };

  if (!activeOption) return null;

  return (
    <div className="space-y-6">
      {/* Option Selector Header */}
      <div className="bg-white border border-neutral-200 rounded-xl p-4 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-neutral-900">SWOT Analysis Matrix</h3>
          <p className="text-xs text-neutral-500">Evaluate Strengths, Weaknesses, Opportunities, and Threats</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {options.map((opt) => (
            <button
              key={opt.id}
              onClick={() => setActiveOptId(opt.id)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeOptId === opt.id
                  ? 'bg-neutral-900 text-white shadow-xs'
                  : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-700 border border-neutral-200'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: opt.color }} />
              <span>{opt.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 2x2 SWOT Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* STRENGTHS (Internal / Positive) */}
        <div className="bg-white border border-neutral-200 rounded-xl p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-emerald-100 text-emerald-950 font-bold text-sm">
            <div className="p-1.5 rounded bg-emerald-100 border border-emerald-200">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
            </div>
            <span>Strengths (Internal Advantages)</span>
          </div>
          <ul className="space-y-2.5 min-h-[140px]">
            {activeOption.swot.strengths.length === 0 ? (
              <p className="text-xs text-neutral-400 italic py-4">No strengths recorded.</p>
            ) : (
              activeOption.swot.strengths.map((item, idx) => (
                <li
                  key={idx}
                  className="group flex items-start justify-between gap-2 p-3 rounded-lg bg-neutral-50 border border-neutral-200 hover:border-emerald-300 text-xs text-neutral-800"
                >
                  <span className="leading-snug">{item}</span>
                  <button
                    onClick={() => handleDeleteItem('strengths', idx)}
                    className="opacity-0 group-hover:opacity-100 text-neutral-400 hover:text-rose-600 transition-opacity"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>

        {/* WEAKNESSES (Internal / Negative) */}
        <div className="bg-white border border-neutral-200 rounded-xl p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-rose-100 text-rose-950 font-bold text-sm">
            <div className="p-1.5 rounded bg-rose-100 border border-rose-200">
              <AlertOctagon className="w-4 h-4 text-rose-700" />
            </div>
            <span>Weaknesses (Internal Vulnerabilities)</span>
          </div>
          <ul className="space-y-2.5 min-h-[140px]">
            {activeOption.swot.weaknesses.length === 0 ? (
              <p className="text-xs text-neutral-400 italic py-4">No weaknesses recorded.</p>
            ) : (
              activeOption.swot.weaknesses.map((item, idx) => (
                <li
                  key={idx}
                  className="group flex items-start justify-between gap-2 p-3 rounded-lg bg-neutral-50 border border-neutral-200 hover:border-rose-300 text-xs text-neutral-800"
                >
                  <span className="leading-snug">{item}</span>
                  <button
                    onClick={() => handleDeleteItem('weaknesses', idx)}
                    className="opacity-0 group-hover:opacity-100 text-neutral-400 hover:text-rose-600 transition-opacity"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>

        {/* OPPORTUNITIES (External / Positive) */}
        <div className="bg-white border border-neutral-200 rounded-xl p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-blue-100 text-blue-950 font-bold text-sm">
            <div className="p-1.5 rounded bg-blue-100 border border-blue-200">
              <TrendingUp className="w-4 h-4 text-blue-700" />
            </div>
            <span>Opportunities (External Growth Potential)</span>
          </div>
          <ul className="space-y-2.5 min-h-[140px]">
            {activeOption.swot.opportunities.length === 0 ? (
              <p className="text-xs text-neutral-400 italic py-4">No opportunities recorded.</p>
            ) : (
              activeOption.swot.opportunities.map((item, idx) => (
                <li
                  key={idx}
                  className="group flex items-start justify-between gap-2 p-3 rounded-lg bg-neutral-50 border border-neutral-200 hover:border-blue-300 text-xs text-neutral-800"
                >
                  <span className="leading-snug">{item}</span>
                  <button
                    onClick={() => handleDeleteItem('opportunities', idx)}
                    className="opacity-0 group-hover:opacity-100 text-neutral-400 hover:text-rose-600 transition-opacity"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>

        {/* THREATS (External / Negative) */}
        <div className="bg-white border border-neutral-200 rounded-xl p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-amber-100 text-amber-950 font-bold text-sm">
            <div className="p-1.5 rounded bg-amber-100 border border-amber-200">
              <Zap className="w-4 h-4 text-amber-700" />
            </div>
            <span>Threats (External Risks & Hazards)</span>
          </div>
          <ul className="space-y-2.5 min-h-[140px]">
            {activeOption.swot.threats.length === 0 ? (
              <p className="text-xs text-neutral-400 italic py-4">No threats recorded.</p>
            ) : (
              activeOption.swot.threats.map((item, idx) => (
                <li
                  key={idx}
                  className="group flex items-start justify-between gap-2 p-3 rounded-lg bg-neutral-50 border border-neutral-200 hover:border-amber-300 text-xs text-neutral-800"
                >
                  <span className="leading-snug">{item}</span>
                  <button
                    onClick={() => handleDeleteItem('threats', idx)}
                    className="opacity-0 group-hover:opacity-100 text-neutral-400 hover:text-rose-600 transition-opacity"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>

      {/* Add Item to SWOT */}
      <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-xs">
        <h4 className="font-bold text-sm text-neutral-900 mb-3">Add Custom Item to SWOT</h4>
        <form onSubmit={handleAddItem} className="flex flex-wrap items-center gap-3">
          <select
            value={targetQuad}
            onChange={(e) => setTargetQuad(e.target.value as any)}
            className="px-3 py-2 rounded-lg bg-white border border-neutral-200 text-neutral-900 text-xs font-semibold focus:outline-none cursor-pointer"
          >
            <option value="strengths">Strength</option>
            <option value="weaknesses">Weakness</option>
            <option value="opportunities">Opportunity</option>
            <option value="threats">Threat</option>
          </select>

          <input
            type="text"
            value={newItemText}
            onChange={(e) => setNewItemText(e.target.value)}
            placeholder={`Add a new ${targetQuad.slice(0, -1)} for ${activeOption.title}...`}
            className="flex-1 min-w-[240px] px-3.5 py-2 rounded-lg bg-white border border-neutral-200 text-neutral-900 text-xs placeholder-neutral-400 focus:outline-none focus:border-neutral-900"
          />

          <button
            type="submit"
            disabled={!newItemText.trim()}
            className="px-4 py-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-xs transition-colors disabled:opacity-50"
          >
            Add to SWOT
          </button>
        </form>
      </div>
    </div>
  );
};
