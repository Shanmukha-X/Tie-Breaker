import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, Award, AlertTriangle, Lightbulb, Compass, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Decision, Option } from '../types';

interface AIVerdictCardProps {
  decision: Decision;
  onNavigateToTab: (tab: 'matrix' | 'proscons' | 'comparison' | 'swot') => void;
}

export const AIVerdictCard: React.FC<AIVerdictCardProps> = ({
  decision,
  onNavigateToTab,
}) => {
  const { aiVerdict, options, criteria } = decision;

  if (!aiVerdict) return null;

  const winnerOption = options.find((o) => o.id === aiVerdict.winnerOptionId) || options[0];

  // Calculate weighted totals to show exact mathematical breakdown alongside AI verdict
  const calculateWeightedScore = (opt: Option) => {
    let totalWeightedScore = 0;
    let totalWeight = 0;

    criteria.forEach((crit) => {
      const score = opt.scores[crit.id] ?? 5;
      totalWeightedScore += score * crit.weight;
      totalWeight += crit.weight;
    });

    return totalWeight > 0 ? (totalWeightedScore / totalWeight).toFixed(1) : '5.0';
  };

  const winnerScore = winnerOption ? calculateWeightedScore(winnerOption) : '0.0';

  useEffect(() => {
    // Fire festive confetti on verdict render
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#6366f1', '#a855f7', '#ec4899', '#3b82f6']
      });
    } catch (e) {
      // Ignore in non-browser context
    }
  }, [aiVerdict.winnerOptionId]);

  return (
    <div className="space-y-6">
      {/* Top Winner Hero Recommendation Card */}
      <div className="relative overflow-hidden rounded-2xl bg-neutral-900 border border-neutral-800 p-6 sm:p-8 text-white shadow-md">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-neutral-800 border border-neutral-700 text-neutral-300 text-[10px] font-bold uppercase tracking-widest">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>Winner Selection</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-light text-white tracking-tight">
              {winnerOption?.title}
            </h2>

            <p className="text-neutral-300 text-xs sm:text-sm leading-relaxed">
              {aiVerdict.summary}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-neutral-800 border border-neutral-700 text-neutral-200 text-xs font-medium">
                <Award className="w-4 h-4 text-blue-400" />
                <span>Weighted Score: <strong className="text-white font-mono text-sm">{winnerScore}</strong> / 10</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-950/80 border border-emerald-800/80 text-emerald-300 text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>{aiVerdict.confidenceScore}% Certainty Score</span>
              </div>
            </div>

            {/* Certainty / Progress bar */}
            <div className="pt-2 max-w-md">
              <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-400 rounded-full transition-all duration-500"
                  style={{ width: `${aiVerdict.confidenceScore}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex md:flex-col items-center gap-3 shrink-0">
            <button
              onClick={() => onNavigateToTab('matrix')}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white text-neutral-900 hover:bg-neutral-100 font-bold text-sm shadow-sm transition-all transform active:scale-95"
            >
              <span>Export & Matrix</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigateToTab('proscons')}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-medium text-xs border border-neutral-700 transition-colors"
            >
              <span>View Pros & Cons</span>
            </button>
          </div>
        </div>
      </div>

      {/* Grid of Key Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Key Decision Drivers */}
        <div className="bg-white border border-neutral-200 rounded-xl p-5 space-y-3 shadow-xs">
          <div className="flex items-center gap-2 text-neutral-900 font-bold text-sm">
            <Compass className="w-4 h-4 text-blue-600" />
            <span>Key Decision Drivers</span>
          </div>
          <ul className="space-y-2">
            {aiVerdict.keyDrivers.map((driver, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-neutral-600">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0" />
                <span>{driver}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Tipping Points */}
        <div className="bg-white border border-neutral-200 rounded-xl p-5 space-y-3 shadow-xs">
          <div className="flex items-center gap-2 text-neutral-900 font-bold text-sm">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            <span>Tipping Points & Conditions</span>
          </div>
          <ul className="space-y-2">
            {aiVerdict.tippingPoints.map((tp, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-neutral-600">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                <span>{tp}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Blind Spots & Watchlist */}
        <div className="bg-white border border-neutral-200 rounded-xl p-5 space-y-3 shadow-xs">
          <div className="flex items-center gap-2 text-neutral-900 font-bold text-sm">
            <AlertTriangle className="w-4 h-4 text-rose-500" />
            <span>Blind Spots & Risks</span>
          </div>
          <ul className="space-y-2">
            {aiVerdict.blindSpots.map((bs, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-neutral-600">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                <span>{bs}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
