import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { ProfileInput } from '../utils/calculations';
import { 
  Car, Bus, Train, Plane, Users, Zap, Flame, Salad, ShoppingBag, MapPin, 
  ArrowRight, ArrowLeft, Leaf 
} from 'lucide-react';

export const OnboardingWizard: React.FC = () => {
  const { completeOnboarding } = useApp();
  const [step, setStep] = useState<number>(0);
  
  // Local state for answers
  const [transportMode, setTransportMode] = useState<string>('petrol_car');
  const [weeklyCarKm, setWeeklyCarKm] = useState<number>(100);
  const [flightsShortHaul, setFlightsShortHaul] = useState<number>(1);
  const [flightsLongHaul, setFlightsLongHaul] = useState<number>(0);
  const [householdSize, setHouseholdSize] = useState<number>(1);
  const [homeEnergyKwh, setHomeEnergyKwh] = useState<number>(300);
  const [heatingType, setHeatingType] = useState<string>('gas');
  const [dietType, setDietType] = useState<string>('average');
  const [shoppingFrequency, setShoppingFrequency] = useState<string>('average');
  const [region, setRegion] = useState<string>('US');

  const totalSteps = 10;

  const nextStep = () => {
    // If they choose 'none' for transport, skip the commute distance question
    if (step === 1 && transportMode === 'none') {
      setStep(3);
    } else {
      setStep(prev => Math.min(prev + 1, totalSteps));
    }
  };

  const prevStep = () => {
    if (step === 3 && transportMode === 'none') {
      setStep(1);
    } else {
      setStep(prev => Math.max(prev - 1, 0));
    }
  };

  const handleSubmit = () => {
    const data: ProfileInput = {
      transport_mode: transportMode,
      weekly_car_km: transportMode === 'none' ? 0 : weeklyCarKm,
      flights_short_haul_per_year: flightsShortHaul,
      flights_long_haul_per_year: flightsLongHaul,
      home_energy_kwh_monthly: homeEnergyKwh,
      heating_type: heatingType,
      diet_type: dietType,
      shopping_frequency: shoppingFrequency,
      household_size: householdSize,
      region: region
    };
    completeOnboarding(data);
  };

  const progressPercentage = (step / totalSteps) * 100;

  return (
    <div className="max-w-xl mx-auto my-8 px-4">
      {/* Top Brand Logo & Progress Bar */}
      {step > 0 && (
        <div className="mb-8">
          <div className="flex justify-between items-center text-xs text-sage-500 mb-2 font-medium">
            <span className="flex items-center gap-1 font-sans">
              <Leaf size={14} className="text-brand-500" />
              Carbon Compass
            </span>
            <span>Question {step} of {totalSteps}</span>
          </div>
          <div className="w-full bg-sage-200 h-1.5 rounded-full overflow-hidden dark:bg-sage-800">
            <div 
              className="bg-brand-500 h-full transition-all duration-500 ease-out"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
      )}

      {/* Slide Container */}
      <div className="bg-white rounded-2xl border border-sage-100 shadow-xl p-8 dark:bg-sage-900 dark:border-sage-800 min-h-[400px] flex flex-col justify-between animate-slide-up">
        
        {/* Step 0: Welcome Screen */}
        {step === 0 && (
          <div className="flex flex-col items-center text-center space-y-6 my-auto">
            <div className="p-4 bg-brand-50 rounded-2xl dark:bg-brand-950/40 text-brand-600 dark:text-brand-400">
              <Leaf size={48} className="animate-pulse" />
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-sage-900 dark:text-white">
              Discover Your <span className="text-brand-600">Carbon Compass</span>
            </h1>
            <p className="text-sage-600 dark:text-sage-300 text-sm max-w-sm leading-relaxed">
              Understand, track, and trim down your footprint. Let's build your lifestyle profile in 2 minutes to unlock personalized, low-friction climate actions.
            </p>
            <button
              onClick={nextStep}
              className="w-full mt-4 flex items-center justify-center gap-2 py-3.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl shadow-lg shadow-brand-500/20 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
            >
              Get Started
              <ArrowRight size={18} />
            </button>
          </div>
        )}

        {/* Step 1: Transport Mode */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-sage-900 dark:text-white">How do you usually get to work or commute?</h2>
              <p className="text-xs text-sage-500 dark:text-sage-400 mt-1">Select your primary daily transport mode.</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              {[
                { id: 'petrol_car', label: 'Petrol Car', icon: <Car size={20} /> },
                { id: 'diesel_car', label: 'Diesel Car', icon: <Car size={20} /> },
                { id: 'electric_car', label: 'Electric EV', icon: <Car size={20} className="text-brand-500" /> },
                { id: 'bus', label: 'Bus / Shuttle', icon: <Bus size={20} /> },
                { id: 'train', label: 'Train / Subway', icon: <Train size={20} /> },
                { id: 'none', label: 'Remote / Walk', icon: <Leaf size={20} /> },
              ].map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setTransportMode(opt.id)}
                  className={`flex items-center gap-3 p-4 rounded-xl border text-left font-medium transition-all ${
                    transportMode === opt.id 
                      ? 'border-brand-500 bg-brand-50/50 text-brand-700 dark:bg-brand-950/20 dark:text-brand-400' 
                      : 'border-sage-100 hover:border-sage-300 dark:border-sage-800 dark:hover:border-sage-700'
                  }`}
                >
                  <span className={`${transportMode === opt.id ? 'text-brand-600 dark:text-brand-400' : 'text-sage-400'}`}>
                    {opt.icon}
                  </span>
                  <span className="text-sm">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Commute Distance */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-sage-900 dark:text-white">What is your weekly commute distance?</h2>
              <p className="text-xs text-sage-500 dark:text-sage-400 mt-1">Estimates include both outgoing and return journeys.</p>
            </div>

            <div className="py-8 text-center space-y-4">
              <div className="text-5xl font-extrabold text-brand-600">
                {weeklyCarKm} <span className="text-lg font-normal text-sage-500">km / week</span>
              </div>
              <input
                type="range"
                min="10"
                max="500"
                step="10"
                value={weeklyCarKm}
                onChange={e => setWeeklyCarKm(parseInt(e.target.value))}
                className="w-full h-2 bg-sage-200 rounded-lg appearance-none cursor-pointer accent-brand-600 dark:bg-sage-800"
              />
              <div className="flex justify-between text-xs text-sage-400 font-medium px-1">
                <span>10 km</span>
                <span>250 km</span>
                <span>500+ km</span>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Flights Short Haul */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-sage-900 dark:text-white">Short-haul flights taken last year?</h2>
              <p className="text-xs text-sage-500 dark:text-sage-400 mt-1">Flights under 3 hours (e.g., regional or domestic trips).</p>
            </div>

            <div className="flex items-center justify-center gap-6 py-8">
              <button 
                onClick={() => setFlightsShortHaul(prev => Math.max(0, prev - 1))}
                className="w-16 h-16 rounded-full border border-sage-200 hover:border-brand-500 flex items-center justify-center text-2xl font-bold transition-all dark:border-sage-800 cursor-pointer"
              >
                -
              </button>
              <div className="flex flex-col items-center min-w-32">
                <span className="text-5xl font-extrabold text-sage-900 dark:text-white">{flightsShortHaul}</span>
                <span className="text-xs text-sage-400 font-semibold uppercase tracking-wider mt-1">flights</span>
              </div>
              <button 
                onClick={() => setFlightsShortHaul(prev => prev + 1)}
                className="w-16 h-16 rounded-full border border-sage-200 hover:border-brand-500 flex items-center justify-center text-2xl font-bold transition-all dark:border-sage-800 cursor-pointer"
              >
                +
              </button>
            </div>
            <div className="flex items-center gap-2 p-3 bg-sage-50 rounded-lg text-xs text-sage-500 border border-sage-100 dark:bg-sage-950/20 dark:border-sage-800">
              <Plane size={16} className="text-sage-400" />
              <span>We estimate short-haul flights average 800 km per trip.</span>
            </div>
          </div>
        )}

        {/* Step 4: Flights Long Haul */}
        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-sage-900 dark:text-white">Long-haul flights taken last year?</h2>
              <p className="text-xs text-sage-500 dark:text-sage-400 mt-1">Flights over 3 hours (e.g., transcontinental or international trips).</p>
            </div>

            <div className="flex items-center justify-center gap-6 py-8">
              <button 
                onClick={() => setFlightsLongHaul(prev => Math.max(0, prev - 1))}
                className="w-16 h-16 rounded-full border border-sage-200 hover:border-brand-500 flex items-center justify-center text-2xl font-bold transition-all dark:border-sage-800 cursor-pointer"
              >
                -
              </button>
              <div className="flex flex-col items-center min-w-32">
                <span className="text-5xl font-extrabold text-sage-900 dark:text-white">{flightsLongHaul}</span>
                <span className="text-xs text-sage-400 font-semibold uppercase tracking-wider mt-1">flights</span>
              </div>
              <button 
                onClick={() => setFlightsLongHaul(prev => prev + 1)}
                className="w-16 h-16 rounded-full border border-sage-200 hover:border-brand-500 flex items-center justify-center text-2xl font-bold transition-all dark:border-sage-800 cursor-pointer"
              >
                +
              </button>
            </div>
            <div className="flex items-center gap-2 p-3 bg-sage-50 rounded-lg text-xs text-sage-500 border border-sage-100 dark:bg-sage-950/20 dark:border-sage-800">
              <Plane size={16} className="text-sage-400" />
              <span>We estimate long-haul flights average 6,500 km per trip.</span>
            </div>
          </div>
        )}

        {/* Step 5: Household Size */}
        {step === 5 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-sage-900 dark:text-white">How many people live in your household?</h2>
              <p className="text-xs text-sage-500 dark:text-sage-400 mt-1">This shares energy carbon impacts across occupants.</p>
            </div>

            <div className="flex items-center justify-center gap-6 py-8">
              <button 
                onClick={() => setHouseholdSize(prev => Math.max(1, prev - 1))}
                className="w-16 h-16 rounded-full border border-sage-200 hover:border-brand-500 flex items-center justify-center text-2xl font-bold transition-all dark:border-sage-800 cursor-pointer"
              >
                -
              </button>
              <div className="flex flex-col items-center min-w-32">
                <span className="text-5xl font-extrabold text-sage-900 dark:text-white">{householdSize}</span>
                <span className="text-xs text-sage-400 font-semibold uppercase tracking-wider mt-1">occupants</span>
              </div>
              <button 
                onClick={() => setHouseholdSize(prev => prev + 1)}
                className="w-16 h-16 rounded-full border border-sage-200 hover:border-brand-500 flex items-center justify-center text-2xl font-bold transition-all dark:border-sage-800 cursor-pointer"
              >
                +
              </button>
            </div>
            <div className="flex items-center gap-2 p-3 bg-sage-50 rounded-lg text-xs text-sage-500 border border-sage-100 dark:bg-sage-950/20 dark:border-sage-800">
              <Users size={16} className="text-sage-400" />
              <span>Sharing heating & utilities divides total energy emissions.</span>
            </div>
          </div>
        )}

        {/* Step 6: Home Energy kWh */}
        {step === 6 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-sage-900 dark:text-white">Estimated monthly electricity consumption?</h2>
              <p className="text-xs text-sage-500 dark:text-sage-400 mt-1">Enter in kWh (kilowatt hours) if known, or use the slider helper.</p>
            </div>

            <div className="py-8 text-center space-y-4">
              <div className="text-5xl font-extrabold text-brand-600">
                {homeEnergyKwh} <span className="text-lg font-normal text-sage-500">kWh / month</span>
              </div>
              <input
                type="range"
                min="50"
                max="1000"
                step="50"
                value={homeEnergyKwh}
                onChange={e => setHomeEnergyKwh(parseInt(e.target.value))}
                className="w-full h-2 bg-sage-200 rounded-lg appearance-none cursor-pointer accent-brand-600 dark:bg-sage-800"
              />
              <div className="flex justify-between text-xs text-sage-400 font-medium px-1">
                <span>50 kWh (Low/Apt)</span>
                <span>350 kWh (Avg)</span>
                <span>1000 kWh (Large House)</span>
              </div>
            </div>
          </div>
        )}

        {/* Step 7: Heating Type */}
        {step === 7 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-sage-900 dark:text-white">What heating source does your home use?</h2>
              <p className="text-xs text-sage-500 dark:text-sage-400 mt-1">Select your primary space-heating utility.</p>
            </div>

            <div className="grid grid-cols-3 gap-4 py-4">
              {[
                { id: 'gas', label: 'Natural Gas', sub: 'Utility Gas Boiler', icon: <Flame className="text-amber-500" /> },
                { id: 'electric', label: 'Electricity', sub: 'Radiator / Heat Pump', icon: <Zap className="text-brand-500" /> },
                { id: 'other', label: 'Other', sub: 'Oil / Biomass / Wood', icon: <Leaf className="text-sage-400" /> },
              ].map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setHeatingType(opt.id)}
                  className={`flex flex-col items-center text-center p-5 rounded-xl border transition-all ${
                    heatingType === opt.id 
                      ? 'border-brand-500 bg-brand-50/50 text-brand-700 dark:bg-brand-950/20 dark:text-brand-400' 
                      : 'border-sage-100 hover:border-sage-300 dark:border-sage-800 dark:hover:border-sage-700'
                  }`}
                >
                  <span className="p-3 bg-sage-50 rounded-full dark:bg-sage-800 mb-3">
                    {opt.icon}
                  </span>
                  <span className="text-sm font-bold block">{opt.label}</span>
                  <span className="text-[10px] text-sage-400 font-medium mt-1 leading-tight">{opt.sub}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 8: Diet Type */}
        {step === 8 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-sage-900 dark:text-white">Describe your typical weekly diet.</h2>
              <p className="text-xs text-sage-500 dark:text-sage-400 mt-1">Dietary carbon footprint accounts for meat/agriculture lifecycles.</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { id: 'meat-heavy', label: 'Meat-Heavy', desc: 'Frequent red meat, poultry, and dairy daily.' },
                { id: 'average', label: 'Average Diet', desc: 'Mixed meat, vegetables, and typical meals.' },
                { id: 'vegetarian', label: 'Vegetarian', desc: 'No meat or fish; consumes eggs and dairy.' },
                { id: 'vegan', label: 'Vegan', desc: 'Purely plant-based nutrition; zero animal products.' },
              ].map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setDietType(opt.id)}
                  className={`flex flex-col p-4 rounded-xl border text-left font-medium transition-all ${
                    dietType === opt.id 
                      ? 'border-brand-500 bg-brand-50/50 text-brand-700 dark:bg-brand-950/20 dark:text-brand-400' 
                      : 'border-sage-100 hover:border-sage-300 dark:border-sage-800 dark:hover:border-sage-700'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-bold">{opt.label}</span>
                    {opt.id === 'vegan' && <Salad size={16} className="text-brand-500" />}
                  </div>
                  <span className="text-xs text-sage-500 dark:text-sage-400 font-normal leading-normal">{opt.desc}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 9: Shopping Habits */}
        {step === 9 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-sage-900 dark:text-white">What are your typical buying and shopping habits?</h2>
              <p className="text-xs text-sage-500 dark:text-sage-400 mt-1">Reflects your purchase frequency of new physical goods.</p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {[
                { id: 'low', label: 'Low', sub: 'Essentials & Secondhand', desc: 'Rarely buy new clothes/gadgets. Focus on repair.' },
                { id: 'average', label: 'Average', sub: 'Standard Retailer', desc: 'Occasional clothing, updates, items replaced as needed.' },
                { id: 'high', label: 'High', sub: 'Frequent Purchases', desc: 'Active shopper, buy new tech regularly, fast fashion.' },
              ].map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setShoppingFrequency(opt.id)}
                  className={`flex flex-col items-center text-center p-4 rounded-xl border transition-all ${
                    shoppingFrequency === opt.id 
                      ? 'border-brand-500 bg-brand-50/50 text-brand-700 dark:bg-brand-950/20 dark:text-brand-400' 
                      : 'border-sage-100 hover:border-sage-300 dark:border-sage-800 dark:hover:border-sage-700'
                  }`}
                >
                  <span className="p-3 bg-sage-50 rounded-full dark:bg-sage-800 mb-3 text-sage-400">
                    <ShoppingBag size={20} className={shoppingFrequency === opt.id ? 'text-brand-500' : ''} />
                  </span>
                  <span className="text-sm font-bold block">{opt.label}</span>
                  <span className="text-[10px] text-sage-400 mt-1 leading-normal font-normal">{opt.sub}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 10: Region / Country */}
        {step === totalSteps && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-sage-900 dark:text-white">Finally, which region do you live in?</h2>
              <p className="text-xs text-sage-500 dark:text-sage-400 mt-1">Used to establish regional comparisons and grid carbon baselines.</p>
            </div>

            <div className="space-y-4">
              <label className="block text-xs font-bold text-sage-400 uppercase tracking-wider">Select Region</label>
              <div className="relative">
                <select
                  value={region}
                  onChange={e => setRegion(e.target.value)}
                  className="w-full bg-sage-50 border border-sage-200 text-sage-800 rounded-xl p-4 pr-10 text-sm font-semibold focus:outline-none focus:border-brand-500 dark:bg-sage-950 dark:border-sage-800 dark:text-white"
                >
                  <option value="US">United States (US)</option>
                  <option value="UK">United Kingdom (UK)</option>
                  <option value="EU">European Union (EU)</option>
                  <option value="Global">Other / Global Average</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-sage-400">
                  <MapPin size={18} />
                </div>
              </div>

              <div className="p-4 bg-brand-50/50 rounded-xl border border-brand-100 text-xs text-brand-800 dark:bg-brand-950/20 dark:border-brand-900 dark:text-brand-300 leading-relaxed">
                <strong>Why region matters:</strong> Some countries generate power with higher coal usage (making electricity footprint larger), while others have cleaner, hydro/nuclear-heavy grids.
              </div>
            </div>
          </div>
        )}

        {/* Bottom Actions Nav Bar */}
        {step > 0 && (
          <div className="flex gap-4 border-t border-sage-100 dark:border-sage-800 pt-6 mt-6">
            <button
              onClick={prevStep}
              className="flex items-center gap-1.5 px-5 py-3 border border-sage-200 text-sage-700 font-semibold rounded-xl hover:bg-sage-50 transition-all dark:border-sage-800 dark:text-sage-300 dark:hover:bg-sage-800 cursor-pointer"
            >
              <ArrowLeft size={16} />
              Back
            </button>

            {step < totalSteps ? (
              <button
                onClick={nextStep}
                className="flex-1 flex items-center justify-center gap-1.5 py-3 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl shadow-md transition-all cursor-pointer"
              >
                Continue
                <ArrowRight size={16} />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                className="flex-1 flex items-center justify-center gap-1.5 py-3 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl shadow-md transition-all cursor-pointer"
              >
                Reveal Results
                <Leaf size={16} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
