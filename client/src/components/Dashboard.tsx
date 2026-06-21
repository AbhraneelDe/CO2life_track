import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { MethodologyPanel } from './MethodologyPanel';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { Car, Home, Salad, ShoppingBag, Leaf, HelpCircle, ArrowRight, TrendingDown } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { estimates, profile, setActiveTab } = useApp();
  const [selectedCalcCategory, setSelectedCalcCategory] = useState<'transport' | 'home' | 'food' | 'consumption' | 'total' | null>(null);

  if (!estimates || !profile) return null;

  // Convert kg to tonnes
  const totalLowTonnes = (estimates.total.low / 1000).toFixed(1);
  const totalMidTonnes = (estimates.total.mid / 1000).toFixed(1);
  const totalHighTonnes = (estimates.total.high / 1000).toFixed(1);

  const categories = [
    { 
      id: 'transport' as const, 
      label: 'Transport', 
      val: estimates.transport.mid, 
      low: estimates.transport.low,
      high: estimates.transport.high,
      color: '#476654', // Dark Sage
      icon: <Car size={18} />,
      desc: 'Commute & Flights' 
    },
    { 
      id: 'home' as const, 
      label: 'Home Energy', 
      val: estimates.home.mid, 
      low: estimates.home.low,
      high: estimates.home.high,
      color: '#5c806b', // Sage Green
      icon: <Home size={18} />,
      desc: 'Electricity & Heating' 
    },
    { 
      id: 'food' as const, 
      label: 'Diet & Food', 
      val: estimates.food.mid, 
      low: estimates.food.low,
      high: estimates.food.high,
      color: '#a7c0b0', // Light Sage
      icon: <Salad size={18} />,
      desc: 'Agricultural Impact' 
    },
    { 
      id: 'consumption' as const, 
      label: 'Consumption', 
      val: estimates.consumption.mid, 
      low: estimates.consumption.low,
      high: estimates.consumption.high,
      color: '#dcfce7', // Brand Light
      icon: <ShoppingBag size={18} />,
      desc: 'Shopping & Retail' 
    },
  ];

  // Pie chart data
  const chartData = categories.map(cat => ({
    name: cat.label,
    value: cat.val,
    color: cat.color
  }));

  // Benchmark regional comparison (in Tonnes CO2e/year)
  const regionalBenchmarks: { [key: string]: { value: number; label: string } } = {
    US: { value: 16.2, label: 'US National Average' },
    UK: { value: 6.5, label: 'UK National Average' },
    EU: { value: 7.8, label: 'EU Average' },
    Global: { value: 4.7, label: 'Global Average' }
  };

  const userRegion = profile.region || 'US';
  const benchmark = regionalBenchmarks[userRegion] || regionalBenchmarks.Global;
  const userMidTonnesNum = parseFloat(totalMidTonnes);
  
  // Calculate relative percent for comparison bar
  const maxBarValue = Math.max(benchmark.value, userMidTonnesNum) * 1.15;
  const userBarPercent = Math.round((userMidTonnesNum / maxBarValue) * 100);
  const benchmarkBarPercent = Math.round((benchmark.value / maxBarValue) * 100);

  // Identify biggest opportunity category
  const sortedCategories = [...categories].sort((a, b) => b.val - a.val);
  const biggestCategory = sortedCategories[0];

  const opportunityText = {
    transport: 'Your transportation habits represent your largest impact. Adjusting commuting details or choosing lower emission transit has maximum leverage.',
    home: 'Home utility bills and thermal heating are your biggest emissions. Better house insulation or thermostat reductions will save massive carbon.',
    food: 'Your diet represents your highest carbon area. Swapping high-impact meats for plant-based alternatives just twice a week creates high savings.',
    consumption: 'The lifecycle footprint of physical goods and clothing is your main footprint driver. Buying secondhand and repairing saves resources.'
  }[biggestCategory.id];

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Top Welcome Panel */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-sage-900 border border-sage-100 dark:border-sage-800/80 p-6 rounded-2xl shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-sage-900 dark:text-white">Your Carbon Balance</h2>
          <p className="text-sm text-sage-500">Estimates are based on your lifestyle profile and scaled to annual rates.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-brand-50 text-brand-700 font-semibold rounded-xl text-xs dark:bg-brand-950/20 dark:text-brand-400 border border-brand-100/30">
          <Leaf size={14} className="text-brand-500" />
          Active Profile: {userRegion} Region
        </div>
      </div>

      {/* Main Stats Block */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Tonnes Headline Card */}
        <div className="bg-white dark:bg-sage-900 border border-sage-100 dark:border-sage-800 p-8 rounded-2xl shadow-sm flex flex-col justify-between space-y-6">
          <div>
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-sage-400 uppercase tracking-wider">Estimated Carbon Footprint</span>
              <button 
                onClick={() => setSelectedCalcCategory('total')}
                className="text-sage-400 hover:text-brand-500 cursor-pointer transition-colors"
                title="View Calculation Formula"
              >
                <HelpCircle size={16} />
              </button>
            </div>
            
            <div className="mt-4">
              <div className="text-5xl font-extrabold text-sage-900 dark:text-white tracking-tight leading-none">
                {totalLowTonnes}–{totalHighTonnes}
              </div>
              <div className="text-sm font-semibold text-sage-500 mt-2">
                Tonnes CO2e / year
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-sage-100 dark:border-sage-800">
            <div className="flex items-center gap-2 text-xs text-sage-500 leading-relaxed">
              <TrendingDown className="text-brand-500 shrink-0" size={16} />
              <span>We estimate the median footprint is <strong>{totalMidTonnes} tonnes</strong>, reflecting typical operational averages.</span>
            </div>
          </div>
        </div>

        {/* Recharts Pie Breakdown */}
        <div className="bg-white dark:bg-sage-900 border border-sage-100 dark:border-sage-800 p-6 rounded-2xl shadow-sm lg:col-span-2 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="w-full md:w-1/2 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: any) => [`${(Number(value) / 1000).toFixed(2)} tonnes`, 'Footprint']}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e6ede9' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="w-full md:w-1/2 space-y-4">
            <h3 className="text-sm font-bold text-sage-400 uppercase tracking-wider">Category Breakdown</h3>
            <div className="grid grid-cols-2 gap-4">
              {categories.map((cat) => {
                const pct = ((cat.val / estimates.total.mid) * 100).toFixed(0);
                return (
                  <div key={cat.id} className="space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-sage-700 dark:text-sage-300">
                      <span style={{ color: cat.color }}>{cat.icon}</span>
                      <span>{cat.label}</span>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-base font-bold text-sage-900 dark:text-white">{(cat.val / 1000).toFixed(1)}t</span>
                      <span className="text-[10px] font-semibold text-sage-400">({pct}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>

      {/* Embedded Calculation Math Panel */}
      {selectedCalcCategory && (
        <MethodologyPanel 
          category={selectedCalcCategory} 
          onClose={() => setSelectedCalcCategory(null)} 
        />
      )}

      {/* Comparisons and Opportunity Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Opportunity Card */}
        <div className="bg-white dark:bg-sage-900 border border-sage-100 dark:border-sage-800 p-6 rounded-2xl shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-brand-700 dark:text-brand-400 font-bold text-sm uppercase tracking-wider">
            <Leaf size={18} />
            Biggest Opportunity
          </div>
          <div>
            <h3 className="text-lg font-bold text-sage-900 dark:text-white">
              Optimize {biggestCategory.label}
            </h3>
            <p className="text-xs text-sage-500 mt-1 leading-relaxed">
              {opportunityText}
            </p>
          </div>
          <button 
            onClick={() => setActiveTab('actions')}
            className="flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:text-brand-700 cursor-pointer pt-2 group"
          >
            Find a next step
            <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>

        {/* Benchmarks Comparison Card */}
        <div className="bg-white dark:bg-sage-900 border border-sage-100 dark:border-sage-800 p-6 rounded-2xl shadow-sm space-y-6">
          <h3 className="text-xs font-bold text-sage-400 uppercase tracking-wider">How You Compare</h3>
          
          <div className="space-y-4">
            {/* User Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-sage-800 dark:text-sage-200">Your Average</span>
                <span className="text-brand-600 font-extrabold">{totalMidTonnes} tonnes</span>
              </div>
              <div className="w-full bg-sage-100 dark:bg-sage-800 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-brand-600 h-full rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${userBarPercent}%` }}
                />
              </div>
            </div>

            {/* Benchmark Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-sage-400">{benchmark.label}</span>
                <span className="text-sage-500">{benchmark.value.toFixed(1)} tonnes</span>
              </div>
              <div className="w-full bg-sage-100 dark:bg-sage-800 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-sage-300 dark:bg-sage-700 h-full rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${benchmarkBarPercent}%` }}
                />
              </div>
            </div>
          </div>
          <div className="text-[10px] text-sage-400 text-center leading-normal">
            National average numbers represent per-capita figures (including public infrastructure weights).
          </div>
        </div>

      </div>

      {/* Traceability: Category Click Grid */}
      <div className="bg-white dark:bg-sage-900 border border-sage-100 dark:border-sage-800 p-6 rounded-2xl shadow-sm space-y-4">
        <h3 className="text-xs font-bold text-sage-400 uppercase tracking-wider">Transparency Trace</h3>
        <p className="text-xs text-sage-500 leading-normal">Click any category below to reveal the exact mathematical formulas, environmental coefficients, and official database citations.</p>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCalcCategory(cat.id)}
              className={`p-4 rounded-xl border text-left hover:shadow transition-all hover:border-brand-300 cursor-pointer ${
                selectedCalcCategory === cat.id 
                  ? 'border-brand-500 bg-brand-50/20 dark:border-brand-600' 
                  : 'border-sage-100 dark:border-sage-800'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-sage-800 dark:text-sage-200">
                <span style={{ color: cat.color }}>{cat.icon}</span>
                <span>{cat.label}</span>
              </div>
              <span className="text-[10px] text-sage-400 mt-1 block font-medium">Click to Trace Math</span>
            </button>
          ))}
        </div>
      </div>

    </div>
  );
};
