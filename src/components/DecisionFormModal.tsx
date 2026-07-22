import React, { useState } from 'react';
import { X, Sparkles, Plus, Trash2, Wand2, Lightbulb, ArrowRight, Loader2 } from 'lucide-react';
import { SAMPLE_PRESETS } from '../data/presets';
import { SamplePreset } from '../types';

interface DecisionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (title: string, context: string, options: string[]) => Promise<void>;
  isAnalyzing: boolean;
}

export const DecisionFormModal: React.FC<DecisionFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isAnalyzing,
}) => {
  const [title, setTitle] = useState('');
  const [context, setContext] = useState('');
  const [options, setOptions] = useState<string[]>(['', '']);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');

  if (!isOpen) return null;

  const handleAddOption = () => {
    if (options.length < 5) {
      setOptions([...options, '']);
    }
  };

  const handleRemoveOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const handleOptionChange = (index: number, val: string) => {
    const updated = [...options];
    updated[index] = val;
    setOptions(updated);
  };

  const handlePresetSelect = (preset: SamplePreset) => {
    setTitle(preset.title);
    setContext(preset.context);
    setOptions(preset.options);
  };

  const handleAutoSuggestOptions = async () => {
    if (!title.trim()) return;
    setIsSuggesting(true);
    try {
      const res = await fetch('/api/suggest-options', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, context }),
      });
      const data = await res.json();
      if (Array.isArray(data.options) && data.options.length >= 2) {
        setOptions(data.options);
      }
    } catch (err) {
      console.error('Failed to suggest options:', err);
    } finally {
      setIsSuggesting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validOptions = options.map((o) => o.trim()).filter(Boolean);
    if (!title.trim() || validOptions.length < 2) return;

    setLoadingStep('Initializing AI Decision Engine...');
    const steps = [
      'Extracting pros and cons per choice...',
      'Synthesizing SWOT matrices...',
      'Weighting criteria & quantifying scores...',
      'Formulating AI Tiebreaker Verdict...'
    ];

    let stepIdx = 0;
    const interval = setInterval(() => {
      stepIdx = (stepIdx + 1) % steps.length;
      setLoadingStep(steps[stepIdx]);
    }, 1200);

    try {
      await onSubmit(title.trim(), context.trim(), validOptions);
    } finally {
      clearInterval(interval);
      setLoadingStep('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-neutral-900/40 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white border border-neutral-200 rounded-2xl shadow-xl overflow-hidden my-8">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 bg-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-neutral-100 border border-neutral-200 text-neutral-900">
              <Sparkles className="w-5 h-5 text-neutral-800" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-neutral-900">Create New Decision</h2>
              <p className="text-xs text-neutral-500">Describe your dilemma and choices for AI trade-off analysis</p>
            </div>
          </div>
          {!isAnalyzing && (
            <button
              onClick={onClose}
              className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {isAnalyzing ? (
          <div className="p-12 text-center flex flex-col items-center justify-center min-h-[360px]">
            <div className="relative mb-6">
              <div className="w-16 h-16 rounded-2xl bg-neutral-900 p-0.5 flex items-center justify-center shadow-md">
                <Wand2 className="w-8 h-8 text-white animate-spin" />
              </div>
            </div>
            <h3 className="text-xl font-bold text-neutral-900 mb-2">Analyzing Decision Options</h3>
            <p className="text-neutral-600 font-medium text-sm mb-6 animate-fade-in">{loadingStep}</p>
            <div className="w-full max-w-md bg-neutral-100 h-2 rounded-full overflow-hidden border border-neutral-200">
              <div className="bg-neutral-900 h-full w-full animate-pulse" />
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
            {/* Quick Presets */}
            <div>
              <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                Quick Presets (1-Click Sample Scenarios)
              </label>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_PRESETS.map((preset, idx) => (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => handlePresetSelect(preset)}
                    className="px-2.5 py-1 text-xs rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-medium border border-neutral-200 transition-all text-left"
                  >
                    {preset.title.split(':')[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Decision Title */}
            <div>
              <label className="block text-sm font-bold text-neutral-900 mb-1.5">
                What decision do you need to make? <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Should I move to Austin or stay in San Francisco?"
                required
                className="w-full px-4 py-2.5 rounded-lg bg-white border border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 transition-colors text-sm"
              />
            </div>

            {/* Context / Notes */}
            <div>
              <label className="block text-sm font-bold text-neutral-900 mb-1.5">
                Context & Personal Priorities <span className="text-neutral-400 text-xs font-normal">(Optional)</span>
              </label>
              <textarea
                value={context}
                onChange={(e) => setContext(e.target.value)}
                rows={2}
                placeholder="e.g., I value work-life balance and saving for a home. My current lease expires in 2 months..."
                className="w-full px-4 py-2.5 rounded-lg bg-white border border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 transition-colors text-sm resize-none"
              />
            </div>

            {/* Options Under Consideration */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-bold text-neutral-900">
                  Options / Choices to Compare <span className="text-rose-500">*</span>
                </label>
                {title.trim() && (
                  <button
                    type="button"
                    onClick={handleAutoSuggestOptions}
                    disabled={isSuggesting}
                    className="flex items-center gap-1.5 text-xs text-neutral-800 hover:text-black font-semibold disabled:opacity-50"
                  >
                    {isSuggesting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Wand2 className="w-3.5 h-3.5" />
                    )}
                    <span>AI Suggest Choices</span>
                  </button>
                )}
              </div>

              <div className="space-y-2.5">
                {options.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-6 text-center text-xs font-bold text-neutral-400">
                      #{idx + 1}
                    </span>
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => handleOptionChange(idx, e.target.value)}
                      placeholder={`Choice ${idx + 1} (e.g. ${idx === 0 ? 'Relocate to Austin' : 'Stay in San Francisco'})`}
                      required
                      className="flex-1 px-3.5 py-2 rounded-lg bg-white border border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-900 text-sm"
                    />
                    {options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveOption(idx)}
                        className="p-2 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {options.length < 5 && (
                <button
                  type="button"
                  onClick={handleAddOption}
                  className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-neutral-800 hover:text-black transition-colors"
                >
                  <Plus className="w-4 h-4" /> Add Another Option
                </button>
              )}
            </div>

            {/* Footer Submission */}
            <div className="pt-4 border-t border-neutral-200 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-neutral-600 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!title.trim() || options.filter((o) => o.trim()).length < 2}
                className="flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-neutral-900 hover:bg-neutral-800 rounded-lg shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95"
              >
                <Sparkles className="w-4 h-4" />
                <span>Break the Tie with AI</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
