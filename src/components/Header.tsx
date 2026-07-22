import React from 'react';
import { Scale, Plus, History, Sparkles } from 'lucide-react';

interface HeaderProps {
  currentTitle?: string;
  onNewDecision: () => void;
  onOpenHistory: () => void;
  hasApiKey: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentTitle,
  onNewDecision,
  onOpenHistory,
  hasApiKey,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-neutral-200 text-neutral-900 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-neutral-900 rounded-lg flex items-center justify-center text-white shrink-0 shadow-xs">
            <Scale className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-lg tracking-tight text-neutral-900">
                The Tiebreaker
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] uppercase tracking-wider font-bold bg-neutral-100 text-neutral-600 border border-neutral-200">
                <Sparkles className="w-3 h-3 text-neutral-500" /> AI Engine
              </span>
            </div>
            {currentTitle && (
              <p className="text-xs text-neutral-500 truncate max-w-[200px] sm:max-w-xs md:max-w-md">
                Active: <span className="text-neutral-800 font-medium">{currentTitle}</span>
              </p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onOpenHistory}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:text-neutral-900 bg-neutral-100 hover:bg-neutral-200 rounded-lg border border-neutral-200 transition-colors"
            title="View saved decisions"
          >
            <History className="w-4 h-4 text-neutral-500" />
            <span className="hidden sm:inline">Saved Decisions</span>
          </button>

          <button
            onClick={onNewDecision}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white bg-neutral-900 hover:bg-neutral-800 rounded-lg shadow-sm transition-all transform active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>New Decision</span>
          </button>
        </div>
      </div>
    </header>
  );
};

