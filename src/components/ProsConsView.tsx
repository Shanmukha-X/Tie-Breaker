import React, { useState } from 'react';
import { ThumbsUp, ThumbsDown, Plus, Trash2, Filter, Sparkles, Tag, TrendingUp, AlertTriangle, AlertOctagon, Info, CheckCircle, Gauge } from 'lucide-react';
import { Decision, Option, ProConItem } from '../types';

interface ProsConsViewProps {
  decision: Decision;
  onUpdateDecision: (updated: Decision) => void;
}

const CATEGORIES = ['All', 'Financial', 'Career', 'Lifestyle', 'Risk', 'Growth', 'Time', 'Personal', 'Other'] as const;

interface SentimentDetails {
  label: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  iconName: 'sparkles' | 'trending-up' | 'check' | 'alert-octagon' | 'alert-triangle' | 'info';
  score: number;
}

const getItemSentiment = (item: ProConItem, type: 'pro' | 'con'): SentimentDetails => {
  if (item.sentiment) {
    switch (item.sentiment) {
      case 'Strongly Positive':
        return { label: 'Strongly Positive', badgeBg: 'bg-emerald-100', badgeText: 'text-emerald-900', badgeBorder: 'border-emerald-300', iconName: 'sparkles', score: 2 };
      case 'Positive':
        return { label: 'Positive', badgeBg: 'bg-emerald-50', badgeText: 'text-emerald-800', badgeBorder: 'border-emerald-200', iconName: 'trending-up', score: 1 };
      case 'Mild Positive':
        return { label: 'Mild Positive', badgeBg: 'bg-teal-50', badgeText: 'text-teal-800', badgeBorder: 'border-teal-200', iconName: 'check', score: 0.5 };
      case 'Minor Concern':
        return { label: 'Minor Concern', badgeBg: 'bg-amber-50', badgeText: 'text-amber-800', badgeBorder: 'border-amber-200', iconName: 'info', score: -0.5 };
      case 'Moderate Drawback':
        return { label: 'Moderate Drawback', badgeBg: 'bg-orange-50', badgeText: 'text-orange-900', badgeBorder: 'border-orange-200', iconName: 'alert-triangle', score: -1 };
      case 'Severe Concern':
        return { label: 'Severe Concern', badgeBg: 'bg-rose-100', badgeText: 'text-rose-900', badgeBorder: 'border-rose-300', iconName: 'alert-octagon', score: -2 };
    }
  }

  const textLower = item.text.toLowerCase();

  if (type === 'pro') {
    const isHigh = /massive|huge|transformative|dream|excellent|top|best|unlimited|rapid|major|crucial|outstanding|incredible|freedom/.test(textLower);
    if (item.impact >= 4 || isHigh) {
      return { label: 'Strongly Positive', badgeBg: 'bg-emerald-100', badgeText: 'text-emerald-900', badgeBorder: 'border-emerald-300', iconName: 'sparkles', score: 2 };
    }
    if (item.impact >= 2) {
      return { label: 'Positive', badgeBg: 'bg-emerald-50', badgeText: 'text-emerald-800', badgeBorder: 'border-emerald-200', iconName: 'trending-up', score: 1 };
    }
    return { label: 'Mild Positive', badgeBg: 'bg-teal-50', badgeText: 'text-teal-800', badgeBorder: 'border-teal-200', iconName: 'check', score: 0.5 };
  } else {
    const isSevere = /burnout|severe|toxic|extreme|loss|expensive|fatal|high risk|danger|debt|ruin|drain|unstable|stressful/.test(textLower);
    if (item.impact >= 4 || isSevere) {
      return { label: 'Severe Concern', badgeBg: 'bg-rose-100', badgeText: 'text-rose-900', badgeBorder: 'border-rose-300', iconName: 'alert-octagon', score: -2 };
    }
    if (item.impact >= 2) {
      return { label: 'Moderate Drawback', badgeBg: 'bg-orange-50', badgeText: 'text-orange-900', badgeBorder: 'border-orange-200', iconName: 'alert-triangle', score: -1 };
    }
    return { label: 'Minor Concern', badgeBg: 'bg-amber-50', badgeText: 'text-amber-800', badgeBorder: 'border-amber-200', iconName: 'info', score: -0.5 };
  }
};

export const ProsConsView: React.FC<ProsConsViewProps> = ({
  decision,
  onUpdateDecision,
}) => {
  const { options } = decision;
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeOptId, setActiveOptId] = useState<string>(options[0]?.id || '');

  // State for adding a new item
  const [newItemText, setNewItemText] = useState('');
  const [newItemType, setNewItemType] = useState<'pro' | 'con'>('pro');
  const [newItemCategory, setNewItemCategory] = useState<ProConItem['category']>('Career');
  const [newItemImpact, setNewItemImpact] = useState(3);

  const activeOption = options.find((o) => o.id === activeOptId) || options[0];

  const filterItems = (items: ProConItem[]) => {
    if (selectedCategory === 'All') return items;
    return items.filter((item) => item.category === selectedCategory);
  };

  const renderSentimentBadge = (item: ProConItem, type: 'pro' | 'con') => {
    const s = getItemSentiment(item, type);
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold border ${s.badgeBg} ${s.badgeText} ${s.badgeBorder}`}
        title={`Sentiment Rating: ${s.label}`}
      >
        {s.iconName === 'sparkles' && <Sparkles className="w-2.5 h-2.5 text-emerald-700" />}
        {s.iconName === 'trending-up' && <TrendingUp className="w-2.5 h-2.5 text-emerald-700" />}
        {s.iconName === 'check' && <CheckCircle className="w-2.5 h-2.5 text-teal-700" />}
        {s.iconName === 'alert-octagon' && <AlertOctagon className="w-2.5 h-2.5 text-rose-700" />}
        {s.iconName === 'alert-triangle' && <AlertTriangle className="w-2.5 h-2.5 text-orange-700" />}
        {s.iconName === 'info' && <Info className="w-2.5 h-2.5 text-amber-700" />}
        <span>{s.label}</span>
      </span>
    );
  };

  // Sentiment Summary Statistics for activeOption
  const getOptionSentimentSummary = () => {
    if (!activeOption) return { totalScore: 0, label: 'Neutral', counts: {} as Record<string, number> };

    let totalScore = 0;
    const counts: Record<string, number> = {
      'Strongly Positive': 0,
      'Positive': 0,
      'Mild Positive': 0,
      'Minor Concern': 0,
      'Moderate Drawback': 0,
      'Severe Concern': 0,
    };

    activeOption.pros.forEach((p) => {
      const s = getItemSentiment(p, 'pro');
      totalScore += s.score;
      counts[s.label] = (counts[s.label] || 0) + 1;
    });

    activeOption.cons.forEach((c) => {
      const s = getItemSentiment(c, 'con');
      totalScore += s.score;
      counts[s.label] = (counts[s.label] || 0) + 1;
    });

    let label = 'Balanced Tone';
    if (totalScore >= 4) label = 'Highly Optimistic';
    else if (totalScore >= 1.5) label = 'Favorable Tone';
    else if (totalScore <= -4) label = 'High Hazard / Caution Required';
    else if (totalScore <= -1.5) label = 'Cautious / Negative Tone';

    return { totalScore, label, counts };
  };

  const sentimentSummary = getOptionSentimentSummary();

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemText.trim() || !activeOption) return;

    const newItem: ProConItem = {
      id: `${newItemType}_custom_${Date.now()}`,
      text: newItemText.trim(),
      category: newItemCategory,
      impact: newItemImpact,
    };

    const updatedOptions = options.map((opt) => {
      if (opt.id === activeOption.id) {
        return {
          ...opt,
          pros: newItemType === 'pro' ? [...opt.pros, newItem] : opt.pros,
          cons: newItemType === 'con' ? [...opt.cons, newItem] : opt.cons,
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

  const handleDeleteItem = (optionId: string, itemId: string, type: 'pro' | 'con') => {
    const updatedOptions = options.map((opt) => {
      if (opt.id === optionId) {
        return {
          ...opt,
          pros: type === 'pro' ? opt.pros.filter((p) => p.id !== itemId) : opt.pros,
          cons: type === 'con' ? opt.cons.filter((c) => c.id !== itemId) : opt.cons,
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

  return (
    <div className="space-y-6">
      {/* Option Selector & Category Filter */}
      <div className="bg-white border border-neutral-200 rounded-xl p-4 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Option Tabs */}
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
              <span className={`px-1.5 py-0.2 rounded text-[10px] ${
                activeOptId === opt.id ? 'bg-neutral-800 text-neutral-300' : 'bg-neutral-200 text-neutral-600'
              }`}>
                +{opt.pros.length} / -{opt.cons.length}
              </span>
            </button>
          ))}
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          <Filter className="w-3.5 h-3.5 text-neutral-400 shrink-0 mr-1" />
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-neutral-900 text-white font-bold'
                  : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Sentiment Analysis Tone Overview Bar */}
      {activeOption && (
        <div className="bg-white border border-neutral-200 rounded-xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-neutral-100 border border-neutral-200 text-neutral-900">
              <Gauge className="w-4 h-4 text-neutral-800" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-neutral-900">Sentiment Tone Spectrum:</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-900 text-white">
                  {sentimentSummary.label}
                </span>
              </div>
              <p className="text-[11px] text-neutral-500 mt-0.5">
                Evaluated from text keywords and impact weights for "{activeOption.title}"
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
            {sentimentSummary.counts['Strongly Positive'] > 0 && (
              <span className="px-2 py-1 rounded bg-emerald-100 text-emerald-900 border border-emerald-300 font-semibold">
                {sentimentSummary.counts['Strongly Positive']} Strongly Positive
              </span>
            )}
            {sentimentSummary.counts['Positive'] > 0 && (
              <span className="px-2 py-1 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
                {sentimentSummary.counts['Positive']} Positive
              </span>
            )}
            {sentimentSummary.counts['Mild Positive'] > 0 && (
              <span className="px-2 py-1 rounded bg-teal-50 text-teal-800 border border-teal-200 font-medium">
                {sentimentSummary.counts['Mild Positive']} Mild
              </span>
            )}
            {sentimentSummary.counts['Minor Concern'] > 0 && (
              <span className="px-2 py-1 rounded bg-amber-50 text-amber-800 border border-amber-200 font-medium">
                {sentimentSummary.counts['Minor Concern']} Minor
              </span>
            )}
            {sentimentSummary.counts['Moderate Drawback'] > 0 && (
              <span className="px-2 py-1 rounded bg-orange-50 text-orange-900 border border-orange-200 font-medium">
                {sentimentSummary.counts['Moderate Drawback']} Drawback
              </span>
            )}
            {sentimentSummary.counts['Severe Concern'] > 0 && (
              <span className="px-2 py-1 rounded bg-rose-100 text-rose-900 border border-rose-300 font-semibold">
                {sentimentSummary.counts['Severe Concern']} Severe
              </span>
            )}
          </div>
        </div>
      )}

      {/* Side-by-side Pros and Cons for Selected Option */}
      {activeOption && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* PROS COLUMN */}
          <div className="bg-white border border-neutral-200 rounded-xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-emerald-100 bg-emerald-50/50 -mx-6 -mt-6 p-4 rounded-t-xl">
              <div className="flex items-center gap-2 text-emerald-950 font-bold text-sm">
                <ThumbsUp className="w-4 h-4 text-emerald-600" />
                <span>Pros & Advantages ({filterItems(activeOption.pros).length})</span>
              </div>
            </div>

            <div className="space-y-3 min-h-[220px]">
              {filterItems(activeOption.pros).length === 0 ? (
                <div className="text-center py-10 text-neutral-400 text-xs italic">
                  No pros found under category "{selectedCategory}"
                </div>
              ) : (
                filterItems(activeOption.pros).map((pro) => (
                  <div
                    key={pro.id}
                    className="group flex items-start justify-between gap-3 p-3.5 rounded-lg bg-neutral-50 border border-neutral-200 hover:border-emerald-300 transition-all"
                  >
                    <div className="space-y-1.5 flex-1">
                      <p className="text-xs font-medium text-neutral-900 leading-snug">{pro.text}</p>
                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-neutral-200/80 text-neutral-700">
                          <Tag className="w-2.5 h-2.5 text-neutral-500" /> {pro.category}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded">
                          Impact: +{pro.impact}/5
                        </span>
                        {renderSentimentBadge(pro, 'pro')}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteItem(activeOption.id, pro.id, 'pro')}
                      className="opacity-0 group-hover:opacity-100 p-1.5 text-neutral-400 hover:text-rose-600 rounded hover:bg-neutral-200 transition-all"
                      title="Delete Pro"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* CONS COLUMN */}
          <div className="bg-white border border-neutral-200 rounded-xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-rose-100 bg-rose-50/50 -mx-6 -mt-6 p-4 rounded-t-xl">
              <div className="flex items-center gap-2 text-rose-950 font-bold text-sm">
                <ThumbsDown className="w-4 h-4 text-rose-600" />
                <span>Cons & Drawbacks ({filterItems(activeOption.cons).length})</span>
              </div>
            </div>

            <div className="space-y-3 min-h-[220px]">
              {filterItems(activeOption.cons).length === 0 ? (
                <div className="text-center py-10 text-neutral-400 text-xs italic">
                  No cons found under category "{selectedCategory}"
                </div>
              ) : (
                filterItems(activeOption.cons).map((con) => (
                  <div
                    key={con.id}
                    className="group flex items-start justify-between gap-3 p-3.5 rounded-lg bg-neutral-50 border border-neutral-200 hover:border-rose-300 transition-all"
                  >
                    <div className="space-y-1.5 flex-1">
                      <p className="text-xs font-medium text-neutral-900 leading-snug">{con.text}</p>
                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-neutral-200/80 text-neutral-700">
                          <Tag className="w-2.5 h-2.5 text-neutral-500" /> {con.category}
                        </span>
                        <span className="text-[10px] font-bold text-rose-800 bg-rose-100 px-1.5 py-0.5 rounded">
                          Severity: -{con.impact}/5
                        </span>
                        {renderSentimentBadge(con, 'con')}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteItem(activeOption.id, con.id, 'con')}
                      className="opacity-0 group-hover:opacity-100 p-1.5 text-neutral-400 hover:text-rose-600 rounded hover:bg-neutral-200 transition-all"
                      title="Delete Con"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Form to Add Custom Pro or Con */}
      <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-xs">
        <h4 className="font-bold text-sm text-neutral-900 mb-3 flex items-center gap-2">
          <Plus className="w-4 h-4 text-neutral-700" />
          <span>Add Custom Pro / Con to "{activeOption?.title}"</span>
        </h4>

        <form onSubmit={handleAddItem} className="flex flex-wrap items-center gap-3">
          {/* Type Toggle */}
          <div className="flex rounded-lg bg-neutral-100 p-1 border border-neutral-200">
            <button
              type="button"
              onClick={() => setNewItemType('pro')}
              className={`px-3 py-1.5 text-xs font-bold rounded transition-colors ${
                newItemType === 'pro' ? 'bg-emerald-700 text-white' : 'text-neutral-600'
              }`}
            >
              + Pro
            </button>
            <button
              type="button"
              onClick={() => setNewItemType('con')}
              className={`px-3 py-1.5 text-xs font-bold rounded transition-colors ${
                newItemType === 'con' ? 'bg-rose-700 text-white' : 'text-neutral-600'
              }`}
            >
              - Con
            </button>
          </div>

          {/* Text Input */}
          <input
            type="text"
            value={newItemText}
            onChange={(e) => setNewItemText(e.target.value)}
            placeholder={`Type a custom ${newItemType}...`}
            className="flex-1 min-w-[220px] px-3.5 py-2 rounded-lg bg-white border border-neutral-200 text-neutral-900 placeholder-neutral-400 text-xs focus:outline-none focus:border-neutral-900"
          />

          {/* Category Select */}
          <select
            value={newItemCategory}
            onChange={(e) => setNewItemCategory(e.target.value as any)}
            className="px-3 py-2 rounded-lg bg-white border border-neutral-200 text-neutral-900 text-xs focus:outline-none cursor-pointer"
          >
            {CATEGORIES.filter((c) => c !== 'All').map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Impact Selector */}
          <div className="flex items-center gap-1.5 bg-neutral-100 px-3 py-1.5 rounded-lg border border-neutral-200">
            <span className="text-xs text-neutral-500">Impact:</span>
            <select
              value={newItemImpact}
              onChange={(e) => setNewItemImpact(Number(e.target.value))}
              className="bg-transparent text-neutral-900 font-bold text-xs focus:outline-none cursor-pointer"
            >
              <option value={1}>1 (Minor)</option>
              <option value={2}>2 (Moderate)</option>
              <option value={3}>3 (Notable)</option>
              <option value={4}>4 (Major)</option>
              <option value={5}>5 (Critical)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={!newItemText.trim()}
            className="px-4 py-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-xs transition-colors disabled:opacity-50"
          >
            Add {newItemType === 'pro' ? 'Pro' : 'Con'}
          </button>
        </form>
      </div>
    </div>
  );
};

