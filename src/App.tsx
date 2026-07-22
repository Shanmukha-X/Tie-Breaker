import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { DecisionFormModal } from './components/DecisionFormModal';
import { AIVerdictCard } from './components/AIVerdictCard';
import { WeightedMatrixView } from './components/WeightedMatrixView';
import { ProsConsView } from './components/ProsConsView';
import { SWOTMatrixView } from './components/SWOTMatrixView';
import { ComparisonTableView } from './components/ComparisonTableView';
import { SavedDecisionsModal } from './components/SavedDecisionsModal';
import { Decision } from './types';
import { Sparkles, Scale, Trophy, Calculator, ThumbsUp, Table, Grid, Plus, RefreshCw } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'the_tiebreaker_decisions_v1';

export default function App() {
  const [savedDecisions, setSavedDecisions] = useState<Decision[]>([]);
  const [activeDecision, setActiveDecision] = useState<Decision | null>(null);
  const [activeTab, setActiveTab] = useState<'verdict' | 'matrix' | 'proscons' | 'comparison' | 'swot'>('verdict');

  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [hasApiKey, setHasApiKey] = useState<boolean>(true);

  // Check health and load saved decisions from localStorage
  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => setHasApiKey(data.hasApiKey))
      .catch(() => setHasApiKey(false));

    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        const parsed: Decision[] = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSavedDecisions(parsed);
          setActiveDecision(parsed[0]);
          return;
        }
      }
    } catch (e) {
      console.error('Failed to parse localStorage decisions:', e);
    }

    // Default initial decision if none stored
    const defaultDecision: Decision = {
      id: 'default_decision_1',
      title: 'Career Move: Early-Stage AI Startup vs. Big Tech Corporate',
      context: 'Deciding between employee #12 at an AI startup with equity versus a Senior Engineer role at an established enterprise.',
      options: [
        {
          id: 'opt_1',
          title: 'Early-Stage AI Startup',
          description: 'High autonomy, equity upside, fast-paced learning',
          color: '#8b5cf6',
          pros: [
            { id: 'p1', text: 'Significant stock option equity with massive upside', category: 'Financial', impact: 5 },
            { id: 'p2', text: 'Direct influence on product architecture & strategy', category: 'Career', impact: 5 },
            { id: 'p3', text: 'Accelerated skill growth and broad responsibility', category: 'Growth', impact: 4 }
          ],
          cons: [
            { id: 'c1', text: 'Higher job security risk and runway dependency', category: 'Risk', impact: 4 },
            { id: 'c2', text: 'Unpredictable work hours during sprint pushes', category: 'Lifestyle', impact: 3 }
          ],
          swot: {
            strengths: ['High speed of execution', 'Founding engineering culture', 'Strong autonomy'],
            weaknesses: ['Limited brand prestige early on', 'Fewer established mentorship processes'],
            opportunities: ['Key leadership position as company scales', 'High market demand for generative AI'],
            threats: ['Macroeconomic fundraising slowdowns', 'Competitor big-tech copies']
          },
          scores: { crit_1: 9, crit_2: 4, crit_3: 6, crit_4: 8, crit_5: 5 }
        },
        {
          id: 'opt_2',
          title: 'Big Tech Corporate',
          description: 'High base salary, predictable hours, strong brand name',
          color: '#3b82f6',
          pros: [
            { id: 'p10', text: 'Competitive base pay, cash bonus, and liquid RSUs', category: 'Financial', impact: 5 },
            { id: 'p11', text: 'Clear work-life balance boundaries and benefits', category: 'Lifestyle', impact: 4 },
            { id: 'p12', text: 'Prestigious resume bullet point for future moves', category: 'Career', impact: 4 }
          ],
          cons: [
            { id: 'c10', text: 'Bureaucracy and slower decision-making approvals', category: 'Career', impact: 4 },
            { id: 'c11', text: 'Slower promotion cycles and narrower scope of work', category: 'Growth', impact: 3 }
          ],
          swot: {
            strengths: ['Established infrastructure', 'High financial stability', 'Large internal mobility'],
            weaknesses: ['Slower deployment velocity', 'Heavy cross-team dependencies'],
            opportunities: ['Lead cross-organizational enterprise initiatives', 'Generous 401k match and education stipends'],
            threats: ['Corporate re-orgs or team budget shifts']
          },
          scores: { crit_1: 6, crit_2: 9, crit_3: 8, crit_4: 5, crit_5: 9 }
        }
      ],
      criteria: [
        { id: 'crit_1', name: 'Long-term Upside & Equity', weight: 9, description: 'Potential 3-5 year financial return' },
        { id: 'crit_2', name: 'Job Security & Base Pay', weight: 8, description: 'Immediate cash flow and stability' },
        { id: 'crit_3', name: 'Work-Life & Stress', weight: 7, description: 'Daily hours and mental peace' },
        { id: 'crit_4', name: 'Learning Velocity & Autonomy', weight: 9, description: 'Ability to make technical decisions' },
        { id: 'crit_5', name: 'Brand Prestige & Network', weight: 6, description: 'Resume impact and peer group' }
      ],
      comparisonMatrix: [
        {
          feature: 'Compensation Package',
          category: 'Financial',
          values: { opt_1: 'Base Salary + 0.75% Equity', opt_2: 'Higher Base + $40k Annual Liquid RSUs' }
        },
        {
          feature: 'Weekly Hours',
          category: 'Lifestyle',
          values: { opt_1: '45 - 55 hrs/week', opt_2: '38 - 42 hrs/week' }
        },
        {
          feature: 'Decision Autonomy',
          category: 'Workplace',
          values: { opt_1: 'Full Ownership & Direct CTO Access', opt_2: 'Multi-layer Code Reviews & Design Docs' }
        }
      ],
      aiVerdict: {
        winnerOptionId: 'opt_1',
        confidenceScore: 86,
        summary: 'The Early-Stage AI Startup emerges as the winner due to heavily weighted scores in Learning Velocity and Long-term Upside. If career growth and high upside outweigh immediate stability, this path provides maximum compounding return.',
        keyDrivers: [
          'Direct alignment with high-weighted growth and equity criteria',
          'Faster skill acquisition compounding over a 3-year horizon',
          'Unmatched technical decision-making autonomy'
        ],
        tippingPoints: [
          'Choose the AI Startup if you are in a career building phase and want maximum ownership.',
          'Choose Big Tech if you are preparing for a major life event (e.g. buying a house) requiring predictable cash flow.'
        ],
        blindSpots: [
          'Ensure you evaluate startup runway length (aim for >18 months).',
          'Negotiate anti-dilution equity clauses before signing.'
        ]
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setSavedDecisions([defaultDecision]);
    setActiveDecision(defaultDecision);
    saveToStorage([defaultDecision]);
  }, []);

  const saveToStorage = (decisions: Decision[]) => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(decisions));
    } catch (e) {
      console.error('Failed to save decisions to localStorage:', e);
    }
  };

  const handleCreateDecision = async (title: string, context: string, options: string[]) => {
    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/analyze-decision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, context, options }),
      });

      const newDecision: Decision = await res.json();
      const updatedList = [newDecision, ...savedDecisions];
      setSavedDecisions(updatedList);
      setActiveDecision(newDecision);
      saveToStorage(updatedList);
      setIsFormOpen(false);
      setActiveTab('verdict');
    } catch (err) {
      console.error('Failed to analyze decision:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleUpdateActiveDecision = (updated: Decision) => {
    setActiveDecision(updated);
    const updatedList = savedDecisions.map((d) => (d.id === updated.id ? updated : d));
    setSavedDecisions(updatedList);
    saveToStorage(updatedList);
  };

  const handleDeleteDecision = (decisionId: string) => {
    const updated = savedDecisions.filter((d) => d.id !== decisionId);
    setSavedDecisions(updated);
    saveToStorage(updated);
    if (activeDecision?.id === decisionId) {
      setActiveDecision(updated[0] || null);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans antialiased selection:bg-neutral-900 selection:text-white pb-16">
      {/* Navigation Header */}
      <Header
        currentTitle={activeDecision?.title}
        onNewDecision={() => setIsFormOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        hasApiKey={hasApiKey}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-6">
        {activeDecision ? (
          <>
            {/* Active Decision Header Banner */}
            <div className="bg-white border border-neutral-200 rounded-xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-3xl">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-neutral-100 text-neutral-600 text-[10px] font-bold uppercase tracking-wider border border-neutral-200">
                    Decision Question
                  </span>
                  <span className="text-xs text-neutral-400">
                    {activeDecision.options.length} Choices Compared
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 tracking-tight">
                  {activeDecision.title}
                </h1>
                {activeDecision.context && (
                  <p className="text-xs sm:text-sm text-neutral-500">
                    {activeDecision.context}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setIsFormOpen(true)}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-800 border border-neutral-200 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-neutral-600" />
                  <span>Re-analyze / Edit</span>
                </button>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-1.5 border-b border-neutral-200 pb-2 overflow-x-auto">
              <button
                onClick={() => setActiveTab('verdict')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                  activeTab === 'verdict'
                    ? 'bg-neutral-900 text-white shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/60'
                }`}
              >
                <Trophy className={`w-4 h-4 ${activeTab === 'verdict' ? 'text-amber-300' : 'text-amber-500'}`} />
                <span>AI Verdict & Recommendation</span>
              </button>

              <button
                onClick={() => setActiveTab('matrix')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                  activeTab === 'matrix'
                    ? 'bg-neutral-900 text-white shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/60'
                }`}
              >
                <Calculator className={`w-4 h-4 ${activeTab === 'matrix' ? 'text-blue-300' : 'text-blue-600'}`} />
                <span>Weighted Scoring Matrix</span>
              </button>

              <button
                onClick={() => setActiveTab('proscons')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                  activeTab === 'proscons'
                    ? 'bg-neutral-900 text-white shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/60'
                }`}
              >
                <ThumbsUp className={`w-4 h-4 ${activeTab === 'proscons' ? 'text-emerald-300' : 'text-emerald-600'}`} />
                <span>Pros & Cons</span>
              </button>

              <button
                onClick={() => setActiveTab('comparison')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                  activeTab === 'comparison'
                    ? 'bg-neutral-900 text-white shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/60'
                }`}
              >
                <Table className={`w-4 h-4 ${activeTab === 'comparison' ? 'text-indigo-300' : 'text-indigo-600'}`} />
                <span>Comparison Table</span>
              </button>

              <button
                onClick={() => setActiveTab('swot')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                  activeTab === 'swot'
                    ? 'bg-neutral-900 text-white shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/60'
                }`}
              >
                <Grid className={`w-4 h-4 ${activeTab === 'swot' ? 'text-pink-300' : 'text-pink-600'}`} />
                <span>SWOT Matrix</span>
              </button>
            </div>

            {/* Active View Display */}
            {activeTab === 'verdict' && (
              <AIVerdictCard
                decision={activeDecision}
                onNavigateToTab={(tab) => setActiveTab(tab)}
              />
            )}

            {activeTab === 'matrix' && (
              <WeightedMatrixView
                decision={activeDecision}
                onUpdateDecision={handleUpdateActiveDecision}
              />
            )}

            {activeTab === 'proscons' && (
              <ProsConsView
                decision={activeDecision}
                onUpdateDecision={handleUpdateActiveDecision}
              />
            )}

            {activeTab === 'comparison' && (
              <ComparisonTableView
                decision={activeDecision}
                onUpdateDecision={handleUpdateActiveDecision}
              />
            )}

            {activeTab === 'swot' && (
              <SWOTMatrixView
                decision={activeDecision}
                onUpdateDecision={handleUpdateActiveDecision}
              />
            )}
          </>
        ) : (
          <div className="text-center py-20 bg-white border border-neutral-200 rounded-xl p-8 max-w-xl mx-auto space-y-4 shadow-xs">
            <Scale className="w-12 h-12 text-neutral-700 mx-auto" />
            <h2 className="text-xl font-bold text-neutral-900">No Active Decision</h2>
            <p className="text-xs text-neutral-500">
              Create a decision to compare options with AI pros/cons, SWOT, and weighted scoring.
            </p>
            <button
              onClick={() => setIsFormOpen(true)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-sm shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" /> Start New Decision
            </button>
          </div>
        )}

        {/* Footer Status Bar */}
        <footer className="mt-12 border-t border-neutral-200 pt-6 pb-2 text-xs text-neutral-500 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-[11px] text-neutral-500 font-medium">Model: Tiebreaker-AI-Pro</span>
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
            <span className="text-[11px] text-neutral-400 italic">Local instance synchronized</span>
          </div>
          <div className="text-[11px] text-neutral-400">
            {activeDecision ? `Created ${new Date(activeDecision.createdAt).toLocaleDateString()}` : 'The Tiebreaker'}
          </div>
        </footer>
      </main>

      {/* Decision Creation Modal */}
      <DecisionFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleCreateDecision}
        isAnalyzing={isAnalyzing}
      />

      {/* History Drawer Modal */}
      <SavedDecisionsModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        savedDecisions={savedDecisions}
        currentDecisionId={activeDecision?.id}
        onSelectDecision={(dec) => {
          setActiveDecision(dec);
          setActiveTab('verdict');
        }}
        onDeleteDecision={handleDeleteDecision}
      />
    </div>
  );
}
