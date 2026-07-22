import React, { useState } from 'react';
import { Plus, Trash2, RotateCcw, Calculator, Trophy, HelpCircle, Info } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from 'recharts';
import { Decision, Option, Criterion } from '../types';

interface WeightedMatrixViewProps {
  decision: Decision;
  onUpdateDecision: (updated: Decision) => void;
}

export const WeightedMatrixView: React.FC<WeightedMatrixViewProps> = ({
  decision,
  onUpdateDecision,
}) => {
  const { options, criteria } = decision;
  const [newCritName, setNewCritName] = useState('');
  const [newCritWeight, setNewCritWeight] = useState(5);
  const [showFormulaInfo, setShowFormulaInfo] = useState(false);

  // Mathematical weighted calculation: sum(score * weight) / sum(weights)
  const calculateOptionScore = (opt: Option) => {
    let totalWeightedScore = 0;
    let totalWeight = 0;

    criteria.forEach((crit) => {
      const score = opt.scores[crit.id] ?? 5;
      totalWeightedScore += score * crit.weight;
      totalWeight += crit.weight;
    });

    if (totalWeight === 0) return 0;
    return Number((totalWeightedScore / totalWeight).toFixed(2));
  };

  // Compute and rank all options
  const rankedOptions = options
    .map((opt) => ({
      ...opt,
      weightedScore: calculateOptionScore(opt),
    }))
    .sort((a, b) => b.weightedScore - a.weightedScore);

  const topWinnerId = rankedOptions[0]?.id;

  // Handlers to modify weights and scores
  const handleWeightChange = (critId: string, newWeight: number) => {
    const updatedCriteria = criteria.map((c) =>
      c.id === critId ? { ...c, weight: newWeight } : c
    );
    onUpdateDecision({
      ...decision,
      criteria: updatedCriteria,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleOptionScoreChange = (optId: string, critId: string, score: number) => {
    const updatedOptions = options.map((opt) => {
      if (opt.id === optId) {
        return {
          ...opt,
          scores: {
            ...opt.scores,
            [critId]: score,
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

  const handleAddCriterion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCritName.trim()) return;

    const newCritId = `crit_custom_${Date.now()}`;
    const newCriterion: Criterion = {
      id: newCritId,
      name: newCritName.trim(),
      weight: newCritWeight,
    };

    // Default 5 for all options
    const updatedOptions = options.map((opt) => ({
      ...opt,
      scores: {
        ...opt.scores,
        [newCritId]: 5,
      },
    }));

    onUpdateDecision({
      ...decision,
      criteria: [...criteria, newCriterion],
      options: updatedOptions,
      updatedAt: new Date().toISOString(),
    });

    setNewCritName('');
    setNewCritWeight(5);
  };

  const handleDeleteCriterion = (critId: string) => {
    if (criteria.length <= 1) return; // keep at least 1
    const updatedCriteria = criteria.filter((c) => c.id !== critId);

    const updatedOptions = options.map((opt) => {
      const copyScores = { ...opt.scores };
      delete copyScores[critId];
      return {
        ...opt,
        scores: copyScores,
      };
    });

    onUpdateDecision({
      ...decision,
      criteria: updatedCriteria,
      options: updatedOptions,
      updatedAt: new Date().toISOString(),
    });
  };

  // Recharts dataset
  const chartData = rankedOptions.map((opt) => ({
    name: opt.title.length > 18 ? opt.title.slice(0, 16) + '...' : opt.title,
    fullTitle: opt.title,
    score: opt.weightedScore,
    fill: opt.color || '#6366f1',
  }));

  return (
    <div className="space-y-8">
      {/* Top Banner & Formula Explanation */}
      <div className="bg-white border border-neutral-200 rounded-xl p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-neutral-200">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-neutral-100 border border-neutral-200 text-neutral-900">
              <Calculator className="w-5 h-5 text-neutral-900" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-neutral-900">Weighted Decision Matrix</h3>
              <p className="text-xs text-neutral-500">
                Adjust criteria weights and choice ratings to recalculate quantified scores in real-time.
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowFormulaInfo(!showFormulaInfo)}
            className="flex items-center gap-1.5 text-xs text-neutral-800 hover:text-black font-semibold self-start md:self-auto"
          >
            <Info className="w-4 h-4 text-blue-600" />
            <span>{showFormulaInfo ? 'Hide Formula' : 'How is this calculated?'}</span>
          </button>
        </div>

        {showFormulaInfo && (
          <div className="mt-4 p-4 rounded-lg bg-blue-50 border border-blue-100 text-xs text-blue-900 space-y-2">
            <p className="font-semibold text-blue-950">Weighted Average Formula:</p>
            <div className="font-mono bg-white p-2.5 rounded border border-blue-200 text-blue-900">
              Score = Σ (Criterion Weight × Choice Rating) ÷ Σ (Criterion Weights)
            </div>
            <p className="text-blue-800/80">
              Weights range from 1 (Low Priority) to 10 (Essential). Choice ratings range from 1 (Poor) to 10 (Excellent).
            </p>
          </div>
        )}

        {/* Option Leaderboards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          {rankedOptions.map((opt, rankIdx) => {
            const isLeader = opt.id === topWinnerId;
            return (
              <div
                key={opt.id}
                className={`p-4 rounded-xl border transition-all ${
                  isLeader
                    ? 'bg-neutral-900 border-neutral-800 text-white shadow-md'
                    : 'bg-white border-neutral-200 text-neutral-900'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        rankIdx === 0
                          ? 'bg-amber-400 text-neutral-950'
                          : rankIdx === 1
                          ? 'bg-neutral-200 text-neutral-800'
                          : 'bg-neutral-100 text-neutral-500'
                      }`}
                    >
                      #{rankIdx + 1}
                    </span>
                    <h4
                      className={`font-bold text-sm truncate max-w-[140px] ${
                        isLeader ? 'text-white' : 'text-neutral-900'
                      }`}
                      title={opt.title}
                    >
                      {opt.title}
                    </h4>
                  </div>
                  {isLeader && (
                    <span className="flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-300 bg-amber-400/20 px-2 py-0.5 rounded border border-amber-400/30">
                      <Trophy className="w-3 h-3" /> Leader
                    </span>
                  )}
                </div>

                <div className="flex items-baseline justify-between mb-1">
                  <span className={`text-xs ${isLeader ? 'text-neutral-300' : 'text-neutral-500'}`}>
                    Weighted Score
                  </span>
                  <span className={`text-xl font-mono font-bold ${isLeader ? 'text-white' : 'text-neutral-900'}`}>
                    {opt.weightedScore} <span className="text-xs font-normal opacity-60">/ 10</span>
                  </span>
                </div>

                {/* Progress Bar */}
                <div className={`w-full h-1.5 rounded-full overflow-hidden ${isLeader ? 'bg-neutral-800' : 'bg-neutral-100'}`}>
                  <div
                    className="h-full transition-all duration-500 rounded-full"
                    style={{
                      width: `${(opt.weightedScore / 10) * 100}%`,
                      backgroundColor: opt.color || '#2563eb',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Visual Chart Comparison */}
      <div className="bg-white border border-neutral-200 rounded-xl p-6 shadow-xs">
        <h4 className="font-bold text-sm text-neutral-900 mb-4 flex items-center gap-2">
          <span>Visual Score Breakdown</span>
        </h4>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" opacity={0.8} />
              <XAxis dataKey="name" stroke="#737373" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 10]} stroke="#737373" tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#171717', borderColor: '#262626', borderRadius: '8px', color: '#ffffff' }}
                formatter={(val: number) => [`${val} / 10`, 'Weighted Score']}
              />
              <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Interactive Scoring Matrix Table */}
      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-xs">
        <div className="p-5 border-b border-neutral-200 bg-neutral-50/50 flex items-center justify-between">
          <h4 className="font-bold text-sm text-neutral-900">Criteria Weights & Ratings Editor</h4>
          <span className="text-xs text-neutral-500">Slide weights or ratings to customize</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-neutral-500 font-bold text-[11px] uppercase tracking-wider">
                <th className="py-3.5 px-4 min-w-[200px]">Decision Criteria</th>
                <th className="py-3.5 px-4 min-w-[160px]">Weight (1 - 10)</th>
                {options.map((opt) => (
                  <th key={opt.id} className="py-3.5 px-4 min-w-[180px]">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: opt.color }} />
                      <span className="text-neutral-900 font-bold truncate">{opt.title}</span>
                    </div>
                  </th>
                ))}
                <th className="py-3.5 px-4 w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-neutral-800">
              {criteria.map((crit) => (
                <tr key={crit.id} className="hover:bg-neutral-50/50 transition-colors">
                  {/* Criterion Info */}
                  <td className="py-4 px-4 font-medium text-neutral-900">
                    <div>
                      <span>{crit.name}</span>
                      {crit.description && (
                        <p className="text-xs text-neutral-400 font-normal mt-0.5">{crit.description}</p>
                      )}
                    </div>
                  </td>

                  {/* Weight Slider */}
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={1}
                        max={10}
                        value={crit.weight}
                        onChange={(e) => handleWeightChange(crit.id, Number(e.target.value))}
                        className="w-24 accent-neutral-900 cursor-pointer"
                      />
                      <span className="font-bold text-neutral-900 text-xs px-2 py-0.5 rounded bg-neutral-100 border border-neutral-200 min-w-[28px] text-center font-mono">
                        {crit.weight}x
                      </span>
                    </div>
                  </td>

                  {/* Options Scores */}
                  {options.map((opt) => {
                    const currentScore = opt.scores[crit.id] ?? 5;
                    return (
                      <td key={opt.id} className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <input
                            type="range"
                            min={1}
                            max={10}
                            value={currentScore}
                            onChange={(e) =>
                              handleOptionScoreChange(opt.id, crit.id, Number(e.target.value))
                            }
                            className="w-24 accent-blue-600 cursor-pointer"
                          />
                          <span className="font-semibold text-neutral-900 text-xs px-2 py-0.5 rounded bg-neutral-50 border border-neutral-200 min-w-[28px] text-center font-mono">
                            {currentScore}
                          </span>
                        </div>
                      </td>
                    );
                  })}

                  {/* Delete Criterion */}
                  <td className="py-4 px-4 text-right">
                    {criteria.length > 1 && (
                      <button
                        onClick={() => handleDeleteCriterion(crit.id)}
                        className="p-1.5 text-neutral-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                        title="Delete criterion"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add New Criterion Row */}
        <form onSubmit={handleAddCriterion} className="p-4 border-t border-neutral-200 bg-neutral-50 flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={newCritName}
            onChange={(e) => setNewCritName(e.target.value)}
            placeholder="Add new criterion (e.g., Commute Time, Flexibility)..."
            className="flex-1 min-w-[220px] px-3.5 py-2 rounded-lg bg-white border border-neutral-200 text-neutral-900 placeholder-neutral-400 text-xs focus:outline-none focus:border-neutral-900"
          />
          <div className="flex items-center gap-2">
            <span className="text-xs text-neutral-500">Weight:</span>
            <input
              type="number"
              min={1}
              max={10}
              value={newCritWeight}
              onChange={(e) => setNewCritWeight(Number(e.target.value))}
              className="w-16 px-2 py-1.5 rounded-lg bg-white border border-neutral-200 text-neutral-900 text-xs font-bold text-center"
            />
          </div>
          <button
            type="submit"
            disabled={!newCritName.trim()}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-xs transition-colors disabled:opacity-50"
          >
            <Plus className="w-4 h-4" /> Add Criterion
          </button>
        </form>
      </div>
    </div>
  );
};
