import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  CheckCircle, XCircle, RefreshCw, Award, Smile,
  Car, Home, Salad, ShoppingBag, Bookmark
} from 'lucide-react';

export const ActionsPage: React.FC = () => {
  const { actions, updateActionStatus } = useApp();
  const [filter, setFilter] = useState<string>('all');
  const [subTab, setSubTab] = useState<'catalog' | 'my-actions'>('catalog');

  // Filter actions
  const filteredActions = actions.filter(act => {
    // Sub-tab filter
    if (subTab === 'my-actions') {
      return act.status === 'adopted';
    }
    // Catalog filter: only show suggested or dismissed
    if (act.status === 'adopted') return false;

    if (filter === 'all') return true;
    return act.category === filter;
  });

  // Sort actions: priority_score = savings / effort
  const sortedActions = [...filteredActions].sort((a, b) => {
    if (subTab === 'my-actions') {
      return b.estimated_savings_kg_co2e_year - a.estimated_savings_kg_co2e_year; // Sort by high impact in my actions
    }
    const scoreA = a.estimated_savings_kg_co2e_year / a.effort_score;
    const scoreB = b.estimated_savings_kg_co2e_year / b.effort_score;
    return scoreB - scoreA;
  });

  // Calculate stats for adopted actions
  const adoptedActions = actions.filter(a => a.status === 'adopted');
  const totalSavings = adoptedActions.reduce((sum, a) => sum + a.estimated_savings_kg_co2e_year, 0);

  const getEffortLabel = (score: number) => {
    if (score <= 1) return { text: 'Very Easy', color: 'bg-green-50 text-green-700 dark:bg-green-950/20 dark:text-green-400' };
    if (score <= 2) return { text: 'Easy', color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' };
    if (score <= 3) return { text: 'Medium', color: 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400' };
    if (score <= 4) return { text: 'Challenging', color: 'bg-orange-50 text-orange-700 dark:bg-orange-950/20 dark:text-orange-400' };
    return { text: 'Major Change', color: 'bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-300' };
  };

  const getCategoryIcon = (cat: string) => {
    if (cat === 'transport') return <Car size={16} />;
    if (cat === 'home_energy') return <Home size={16} />;
    if (cat === 'food') return <Salad size={16} />;
    return <ShoppingBag size={16} />;
  };

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-sage-900 border border-sage-100 dark:border-sage-800/80 p-6 rounded-2xl shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-sage-900 dark:text-white">Climate Actions</h2>
          <p className="text-sm text-sage-500">Pairs high-impact savings with low-friction effort levels.</p>
        </div>

        {/* Adopted Action Quick Stats */}
        {adoptedActions.length > 0 && (
          <div className="flex items-center gap-3 bg-brand-50 border border-brand-100/50 px-4 py-2.5 rounded-xl dark:bg-brand-950/20 dark:border-brand-900">
            <Award className="text-brand-500" size={20} />
            <div>
              <span className="text-[10px] text-sage-400 font-bold block uppercase leading-none">Committed Savings</span>
              <span className="text-sm font-bold text-brand-700 dark:text-brand-400">
                {(totalSavings / 1000).toFixed(2)} tonnes CO2e / yr
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Tabs Selection */}
      <div className="flex border-b border-sage-100 dark:border-sage-800">
        <button
          onClick={() => setSubTab('catalog')}
          className={`pb-4 px-6 font-bold text-sm border-b-2 transition-colors cursor-pointer ${
            subTab === 'catalog'
              ? 'border-brand-600 text-brand-600'
              : 'border-transparent text-sage-400 hover:text-sage-600'
          }`}
        >
          Suggested Catalog ({actions.filter(a => a.status !== 'adopted').length})
        </button>
        <button
          onClick={() => setSubTab('my-actions')}
          className={`pb-4 px-6 font-bold text-sm border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
            subTab === 'my-actions'
              ? 'border-brand-600 text-brand-600'
              : 'border-transparent text-sage-400 hover:text-sage-600'
          }`}
        >
          <Bookmark size={14} />
          My Commitments ({adoptedActions.length})
        </button>
      </div>

      {/* Filter and Content Grid */}
      <div className="space-y-6">
        {/* Category Filters (only for catalog) */}
        {subTab === 'catalog' && (
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'All Actions' },
              { id: 'transport', label: 'Transport' },
              { id: 'home_energy', label: 'Home Energy' },
              { id: 'food', label: 'Diet & Food' },
              { id: 'consumption', label: 'Consumption' }
            ].map(cat => (
              <button
                key={cat.id}
                onClick={() => setFilter(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  filter === cat.id
                    ? 'bg-sage-900 border-sage-900 text-white dark:bg-sage-50 dark:border-sage-50 dark:text-sage-950'
                    : 'bg-white border-sage-100 text-sage-600 hover:border-sage-200 dark:bg-sage-900 dark:border-sage-850 dark:text-sage-300'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        )}

        {/* Action Cards List */}
        {sortedActions.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-sage-900 rounded-2xl border border-sage-100 dark:border-sage-850 space-y-3">
            <Smile size={36} className="mx-auto text-sage-300" />
            <h3 className="text-base font-bold text-sage-800 dark:text-sage-200">No actions to show</h3>
            <p className="text-xs text-sage-500 max-w-xs mx-auto leading-relaxed">
              {subTab === 'my-actions' 
                ? "You haven't adopted any commitments yet. Head to the suggested catalog and adopt actions to start your reduction wins!"
                : "Wow, you've gone through the entire catalog! All actions have been adopted or dismissed."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {sortedActions.map(act => {
              const effort = getEffortLabel(act.effort_score);
              return (
                <div 
                  key={act.id} 
                  className={`bg-white dark:bg-sage-900 border rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow ${
                    act.status === 'dismissed' 
                      ? 'border-neutral-100 opacity-60 dark:border-neutral-800/80' 
                      : 'border-sage-100 dark:border-sage-850'
                  }`}
                >
                  <div className="space-y-3">
                    {/* Top Row: Category Icon & Effort Badge */}
                    <div className="flex justify-between items-center">
                      <span className="flex items-center gap-1.5 text-[10px] font-bold text-sage-400 uppercase tracking-wider">
                        {getCategoryIcon(act.category)}
                        {act.category.replace('_', ' ')}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wide uppercase ${effort.color}`}>
                        {effort.text}
                      </span>
                    </div>

                    {/* Action Title & Description */}
                    <div>
                      <h3 className="text-base font-bold text-sage-900 dark:text-white leading-snug">
                        {act.title}
                      </h3>
                      <p className="text-xs text-sage-500 dark:text-sage-400 mt-1.5 leading-relaxed">
                        {act.description}
                      </p>
                    </div>
                  </div>

                  {/* Savings & Button Controls */}
                  <div className="pt-4 border-t border-sage-100 dark:border-sage-800 flex justify-between items-center gap-4">
                    <div>
                      <span className="text-[9px] text-sage-400 font-bold block uppercase leading-none">Est. Annual Savings</span>
                      <span className="text-sm font-bold text-brand-600 mt-0.5 block">
                        {act.estimated_savings_kg_co2e_year} kg CO2e
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {act.status === 'adopted' ? (
                        <button
                          onClick={() => updateActionStatus(act.id, 'suggested')}
                          className="flex items-center gap-1 text-[10px] font-bold text-sage-400 hover:text-sage-600 bg-sage-50 hover:bg-sage-100 py-1.5 px-3 rounded-lg dark:bg-sage-800 dark:text-sage-300 dark:hover:bg-sage-750 cursor-pointer"
                        >
                          <RefreshCw size={12} />
                          Undo Commit
                        </button>
                      ) : (
                        <>
                          {act.status === 'dismissed' ? (
                            <button
                              onClick={() => updateActionStatus(act.id, 'suggested')}
                              className="text-[10px] font-bold text-brand-600 hover:text-brand-700 bg-brand-50 hover:bg-brand-100/50 py-1.5 px-3 rounded-lg dark:bg-brand-950/20 dark:text-brand-400 cursor-pointer"
                            >
                              Restore Card
                            </button>
                          ) : (
                            <>
                              <button
                                onClick={() => updateActionStatus(act.id, 'dismissed')}
                                className="flex items-center justify-center p-2 text-sage-400 hover:text-neutral-600 hover:bg-neutral-50 rounded-lg dark:hover:bg-sage-850 cursor-pointer"
                                title="Dismiss Recommendation"
                              >
                                <XCircle size={18} />
                              </button>
                              <button
                                onClick={() => updateActionStatus(act.id, 'adopted')}
                                className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs py-2 px-4 rounded-xl shadow-sm transition-all cursor-pointer"
                              >
                                <CheckCircle size={14} />
                                I'll try this
                              </button>
                            </>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
