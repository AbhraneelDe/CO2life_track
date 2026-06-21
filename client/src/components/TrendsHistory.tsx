import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { 
  Trophy, CheckCircle, AlertCircle,
  Calendar, MessageSquare, ChevronRight
} from 'lucide-react';

export const TrendsHistory: React.FC = () => {
  const { profile, wins, submitCheckIn, loadTrends, loadWins } = useApp();
  const [trendsData, setTrendsData] = useState<any[]>([]);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState<number>(0);
  const [checkinComplete, setCheckinComplete] = useState<boolean>(false);
  const [loadingTrends, setLoadingTrends] = useState<boolean>(true);

  // Load trends on mount
  const fetchTrends = async () => {
    setLoadingTrends(true);
    const data = await loadTrends();
    
    // Process trends for Recharts
    // The trends come as raw estimate points. Let's group them by calculated_at date.
    const grouped: { [key: string]: any } = {};
    data.forEach(item => {
      const date = new Date(item.calculated_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      if (!grouped[date]) {
        grouped[date] = { date, total: 0 };
      }
      // Convert kg to Tonnes
      const tonnes = item.estimated_kg_co2e / 1000;
      grouped[date][item.category] = parseFloat(tonnes.toFixed(2));
      grouped[date].total = parseFloat((grouped[date].total + tonnes).toFixed(2));
    });

    const chartPoints = Object.values(grouped);
    setTrendsData(chartPoints);
    setLoadingTrends(false);
  };

  useEffect(() => {
    fetchTrends();
  }, [profile]); // Reload when profile updates due to checkin

  // Simulated checkin questions
  const checkinQuestions = [
    {
      key: 'transport_checkin',
      question: 'How did you primarily travel this past week?',
      options: [
        { label: 'Walked / Remoted / No car', value: 'remote', update: { weekly_car_km: 0 } },
        { label: 'Standard car commutes (<100 km)', value: 'low_car', update: { weekly_car_km: 50 } },
        { label: 'Moderate driving (100–250 km)', value: 'mid_car', update: { weekly_car_km: 150 } },
        { label: 'Heavy driving (250+ km)', value: 'high_car', update: { weekly_car_km: 350 } }
      ]
    },
    {
      key: 'diet_checkin',
      question: 'How has your diet been over the past few days?',
      options: [
        { label: 'Mostly vegan / plant-based', value: 'vegan', update: { diet_type: 'vegan' } },
        { label: 'Vegetarian meals', value: 'vegetarian', update: { diet_type: 'vegetarian' } },
        { label: 'Average mixed meals', value: 'average', update: { diet_type: 'average' } },
        { label: 'Meat-heavy meals', value: 'meat-heavy', update: { diet_type: 'meat-heavy' } }
      ]
    },
    {
      key: 'energy_checkin',
      question: 'Did you make adjustments to your home climate/thermostat?',
      options: [
        { label: 'Lowered heating/AC (Saved ~15%)', value: 'save_opt', update: { home_energy_kwh_monthly: Math.round((profile?.home_energy_kwh_monthly || 300) * 0.85) } },
        { label: 'Standard energy usage', value: 'standard', update: {} },
        { label: 'High heating/AC load (Used ~15% extra)', value: 'high_opt', update: { home_energy_kwh_monthly: Math.round((profile?.home_energy_kwh_monthly || 300) * 1.15) } }
      ]
    }
  ];

  const handleAnswerCheckIn = async (option: any) => {
    const question = checkinQuestions[activeQuestionIdx];
    await submitCheckIn(question.key, option.label, option.update);
    setCheckinComplete(true);
    await loadWins();
    await fetchTrends();
  };

  const handleNextCheckin = () => {
    setCheckinComplete(false);
    setActiveQuestionIdx(prev => (prev + 1) % checkinQuestions.length);
  };

  const currentQuestion = checkinQuestions[activeQuestionIdx];

  // Calculate total wins savings
  const winsSavings = wins.reduce((sum, w) => sum + w.estimated_savings_kg_co2e_year, 0);

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-sage-900 border border-sage-100 dark:border-sage-800/80 p-6 rounded-2xl shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-sage-900 dark:text-white">Trends & Progress</h2>
          <p className="text-sm text-sage-500">Track how check-ins and commitments reduce your carbon trajectory.</p>
        </div>
      </div>

      {/* Checkin Banner (Simulated micro questions) */}
      <div className="bg-gradient-to-r from-brand-600 to-sage-800 text-white rounded-2xl p-6 shadow-md border border-brand-500/20">
        <div className="flex items-start gap-4">
          <span className="p-3 bg-white/10 backdrop-blur-sm rounded-xl shrink-0">
            <MessageSquare size={20} />
          </span>
          <div className="space-y-4 flex-1">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-100">Micro Check-in</span>
              <h3 className="text-lg font-bold mt-1">Refine Your Footprint Estimate</h3>
            </div>

            {!checkinComplete ? (
              <div className="space-y-3">
                <p className="text-sm text-brand-50">{currentQuestion.question}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  {currentQuestion.options.map((opt, i) => (
                    <button
                      key={i}
                      onClick={() => handleAnswerCheckIn(opt)}
                      className="bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl p-3 text-xs text-left font-medium transition-all flex justify-between items-center cursor-pointer"
                    >
                      <span>{opt.label}</span>
                      <ChevronRight size={14} className="opacity-60" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4 animate-fade-in">
                <div className="flex items-center gap-2 text-xs font-bold text-brand-200">
                  <CheckCircle size={14} />
                  Check-in Complete! Estimate Adjusted.
                </div>
                <p className="text-xs text-brand-100 leading-relaxed">
                  Your carbon profile has been updated. The trend chart below displays the new calculation history point.
                </p>
                <button
                  onClick={handleNextCheckin}
                  className="px-4 py-2 bg-white text-sage-900 hover:bg-sage-100 font-bold text-xs rounded-xl shadow transition-colors cursor-pointer"
                >
                  Try Another Question
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Trends Graph Block */}
      <div className="bg-white dark:bg-sage-900 border border-sage-100 dark:border-sage-800 p-6 rounded-2xl shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-sm font-bold text-sage-400 uppercase tracking-wider">Footprint Over Time</h3>
          <span className="text-xs text-sage-400 font-medium flex items-center gap-1">
            <Calendar size={12} />
            Calculation History
          </span>
        </div>

        {loadingTrends ? (
          <div className="h-64 flex items-center justify-center text-xs text-sage-400 font-medium">
            Loading trend charts...
          </div>
        ) : trendsData.length < 2 ? (
          <div className="h-64 flex flex-col items-center justify-center text-center space-y-2">
            <AlertCircle size={24} className="text-sage-300" />
            <h4 className="text-sm font-bold text-sage-800 dark:text-sage-200">Waiting for data points</h4>
            <p className="text-xs text-sage-500 max-w-xs leading-normal">
              Once you submit check-ins or adjust your lifestyle profile details, your historical footprints will map out a line chart here.
            </p>
          </div>
        ) : (
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f4f7f5" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis label={{ value: 'Tonnes CO2e', angle: -90, position: 'insideLeft', fontSize: 11 }} tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e6ede9' }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="transport" stroke="#476654" name="Transport" strokeWidth={2} />
                <Line type="monotone" dataKey="home" stroke="#5c806b" name="Home Energy" strokeWidth={2} />
                <Line type="monotone" dataKey="food" stroke="#a7c0b0" name="Food" strokeWidth={2} />
                <Line type="monotone" dataKey="consumption" stroke="#22c55e" name="Consumption" strokeWidth={2} />
                <Line type="monotone" dataKey="total" stroke="#16a34a" name="Total Estimate" strokeWidth={3} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Wins / Commitments Feed */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Wins Statistics Card */}
        <div className="bg-white dark:bg-sage-900 border border-sage-100 dark:border-sage-800 p-6 rounded-2xl shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-sage-400 uppercase tracking-wider block">Your Climate Achievements</span>
            <h3 className="text-2xl font-bold text-sage-900 dark:text-white flex items-center gap-1.5">
              <Trophy size={20} className="text-amber-500" />
              Wins Tracker
            </h3>
            <p className="text-xs text-sage-500 mt-2 leading-relaxed">
              Every action card you adopt is compiled into committed savings. Commitments help lower your future calculated footprint estimates.
            </p>
          </div>
          <div className="bg-sage-50 rounded-xl p-4 dark:bg-sage-950/20 text-center">
            <span className="text-[9px] text-sage-400 font-bold block uppercase leading-none">Cumulative Savings Impact</span>
            <span className="text-2xl font-extrabold text-brand-600 block mt-1">
              {winsSavings} <span className="text-xs font-semibold text-sage-500">kg CO2e / yr</span>
            </span>
          </div>
        </div>

        {/* Wins feed stream */}
        <div className="bg-white dark:bg-sage-900 border border-sage-100 dark:border-sage-800 p-6 rounded-2xl shadow-sm md:col-span-2 space-y-4">
          <h3 className="text-xs font-bold text-sage-400 uppercase tracking-wider">Achievements Stream</h3>
          
          {wins.length === 0 ? (
            <div className="text-center py-12 space-y-2 border border-dashed border-sage-200 rounded-xl dark:border-sage-800">
              <span className="text-2xl">🌱</span>
              <h4 className="text-xs font-bold text-sage-700 dark:text-sage-300">Your carbon journey is starting</h4>
              <p className="text-[10px] text-sage-400 max-w-xs mx-auto leading-normal">Adopt actions on the Climate Actions page to log your very first carbon wins!</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {wins.map((win, i) => (
                <div key={i} className="flex justify-between items-center p-3 bg-sage-50/50 rounded-xl border border-sage-100 dark:bg-sage-950/10 dark:border-sage-850">
                  <div className="flex items-center gap-2.5">
                    <span className="p-1.5 bg-brand-50 rounded-lg dark:bg-brand-950/20 text-brand-600 dark:text-brand-400">
                      <CheckCircle size={14} />
                    </span>
                    <div>
                      <h4 className="text-xs font-bold text-sage-800 dark:text-sage-200 leading-tight">{win.title}</h4>
                      <span className="text-[9px] text-sage-400 block mt-0.5">
                        Adopted on {new Date(win.responded_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-brand-600 block">-{win.estimated_savings_kg_co2e_year} kg</span>
                    <span className="text-[8px] text-sage-400 font-bold block uppercase leading-none">co2e / yr</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
