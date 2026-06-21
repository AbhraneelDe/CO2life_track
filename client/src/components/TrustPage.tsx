import React from 'react';
import { Shield, BookOpen, Scale, AlertTriangle } from 'lucide-react';

export const TrustPage: React.FC = () => {
  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in pb-12">
      
      {/* Title Banner */}
      <div className="bg-white dark:bg-sage-900 border border-sage-100 dark:border-sage-800 p-6 rounded-2xl shadow-sm space-y-2">
        <h2 className="text-2xl font-bold text-sage-900 dark:text-white flex items-center gap-2">
          <Shield className="text-brand-600 dark:text-brand-400" size={24} />
          Methodology & Trust
        </h2>
        <p className="text-sm text-sage-500">
          We believe carbon numbers are only as good as their traceability. Here is our complete data model.
        </p>
      </div>

      {/* Honest Disclaimer Callout */}
      <div className="bg-amber-50 border border-amber-200/60 rounded-2xl p-6 dark:bg-amber-950/20 dark:border-amber-900/60 text-amber-900 dark:text-amber-300 flex items-start gap-4">
        <AlertTriangle className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-500" size={20} />
        <div className="space-y-2">
          <h3 className="text-sm font-bold leading-none">Honest Disclaimer</h3>
          <p className="text-xs leading-relaxed opacity-90">
            This application is designed to drive awareness, education, and individual lifestyle behavior changes. It provides high-confidence estimates based on standard global and national operational research. It is **not** an audit-grade carbon compliance audit or corporate greenhouse gas reporting ledger. 
          </p>
        </div>
      </div>

      {/* Data References Table */}
      <div className="bg-white dark:bg-sage-900 border border-sage-100 dark:border-sage-800 p-6 rounded-2xl shadow-sm space-y-6">
        <h3 className="text-base font-bold text-sage-900 dark:text-white flex items-center gap-2">
          <BookOpen size={18} className="text-sage-400" />
          Core Conversion Factors
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-sage-100 dark:border-sage-850 pb-2 text-sage-400 font-bold">
                <th className="pb-3 pr-4">Category</th>
                <th className="pb-3 pr-4">Value</th>
                <th className="pb-3 pr-4">Unit</th>
                <th className="pb-3">Source & Citation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage-100/50 dark:divide-sage-850 text-sage-700 dark:text-sage-300">
              
              {/* Transport */}
              <tr>
                <td className="py-3 pr-4 font-bold">Petrol Car</td>
                <td className="py-3 pr-4 font-mono font-bold">0.170</td>
                <td className="py-3 pr-4">kg CO2e / km</td>
                <td className="py-3">UK DEFRA (2024) Passenger Vehicles (Medium)</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold">Diesel Car</td>
                <td className="py-3 pr-4 font-mono font-bold">0.165</td>
                <td className="py-3 pr-4">kg CO2e / km</td>
                <td className="py-3">UK DEFRA (2024) Passenger Vehicles (Medium)</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold">Electric EV</td>
                <td className="py-3 pr-4 font-mono font-bold">0.050</td>
                <td className="py-3 pr-4">kg CO2e / km</td>
                <td className="py-3">UK DEFRA (2024) BEV Charging (Average Grid)</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold">Bus Transit</td>
                <td className="py-3 pr-4 font-mono font-bold">0.100</td>
                <td className="py-3 pr-4">kg CO2e / km-pass</td>
                <td className="py-3">UK DEFRA (2024) Local Bus Average</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold">Train Transit</td>
                <td className="py-3 pr-4 font-mono font-bold">0.035</td>
                <td className="py-3 pr-4">kg CO2e / km-pass</td>
                <td className="py-3">UK DEFRA (2024) National Rail Passenger</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold">Short-Haul Flights</td>
                <td className="py-3 pr-4 font-mono font-bold">0.150</td>
                <td className="py-3 pr-4">kg CO2e / km-pass</td>
                <td className="py-3">UK DEFRA (2024) Flights (with Radiative Forcing)</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold">Long-Haul Flights</td>
                <td className="py-3 pr-4 font-mono font-bold">0.190</td>
                <td className="py-3 pr-4">kg CO2e / km-pass</td>
                <td className="py-3">UK DEFRA (2024) Flights (with Radiative Forcing)</td>
              </tr>

              {/* Energy */}
              <tr>
                <td className="py-3 pr-4 font-bold">Grid Electricity</td>
                <td className="py-3 pr-4 font-mono font-bold">0.350</td>
                <td className="py-3 pr-4">kg CO2e / kWh</td>
                <td className="py-3">US EPA eGRID (2023) / Global Avg Mix</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold">Natural Gas</td>
                <td className="py-3 pr-4 font-mono font-bold">0.183</td>
                <td className="py-3 pr-4">kg CO2e / kWh</td>
                <td className="py-3">UK DEFRA (2024) / US EPA Natural Gas fuel</td>
              </tr>

              {/* Diet */}
              <tr>
                <td className="py-3 pr-4 font-bold">Meat-Heavy Diet</td>
                <td className="py-3 pr-4 font-mono font-bold">3,000</td>
                <td className="py-3 pr-4">kg CO2e / year</td>
                <td className="py-3">Scarborough et al. Oxford study (2023)</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold">Average Diet</td>
                <td className="py-3 pr-4 font-mono font-bold">2,200</td>
                <td className="py-3 pr-4">kg CO2e / year</td>
                <td className="py-3">Scarborough et al. Oxford study (2023)</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold">Vegetarian Diet</td>
                <td className="py-3 pr-4 font-mono font-bold">1,500</td>
                <td className="py-3 pr-4">kg CO2e / year</td>
                <td className="py-3">Scarborough et al. Oxford study (2023)</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold">Vegan Diet</td>
                <td className="py-3 pr-4 font-mono font-bold">1,000</td>
                <td className="py-3 pr-4">kg CO2e / year</td>
                <td className="py-3">Scarborough et al. Oxford study (2023)</td>
              </tr>

              {/* Shopping */}
              <tr>
                <td className="py-3 pr-4 font-bold">Low Consumption</td>
                <td className="py-3 pr-4 font-mono font-bold">500</td>
                <td className="py-3 pr-4">kg CO2e / year</td>
                <td className="py-3">UK DEFRA Spend-Based Product Lifecycle (2023)</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold">Average Consumption</td>
                <td className="py-3 pr-4 font-mono font-bold">1,500</td>
                <td className="py-3 pr-4">kg CO2e / year</td>
                <td className="py-3">UK DEFRA Spend-Based Product Lifecycle (2023)</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold">High Consumption</td>
                <td className="py-3 pr-4 font-mono font-bold">3,000</td>
                <td className="py-3 pr-4">kg CO2e / year</td>
                <td className="py-3">UK DEFRA Spend-Based Product Lifecycle (2023)</td>
              </tr>

            </tbody>
          </table>
        </div>
      </div>

      {/* Publications / Citations References list */}
      <div className="bg-white dark:bg-sage-900 border border-sage-100 dark:border-sage-800 p-6 rounded-2xl shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-sage-900 dark:text-white flex items-center gap-1.5">
          <Scale size={18} className="text-sage-400" />
          Academic Publications & Citations
        </h3>
        
        <ul className="space-y-4 text-xs text-sage-600 dark:text-sage-350 list-none leading-relaxed">
          <li className="flex gap-2">
            <span className="text-brand-500 font-bold">1.</span>
            <span>
              <strong>UK Government greenhouse gas reporting conversion factors (2024):</strong> Issued by the Department for Energy Security and Net Zero. Provides carbon footprint conversion coefficients across transport, energy fuels, waste, water, and material packaging.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-brand-500 font-bold">2.</span>
            <span>
              <strong>Scarborough, P. et al. (Nature Food, 2023):</strong> *Vegans, vegetarians, fish-eaters and meat-eaters in the UK show discrepant environmental impacts.* Analyzed the dietary emissions of 55,000 UK individuals, demonstrating that a vegan diet emits 70% fewer daily greenhouse gases than a high-meat diet.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-brand-500 font-bold">3.</span>
            <span>
              <strong>US EPA eGRID (2023):</strong> The Emissions & Generation Resource Integrated Database. Issued by the Environmental Protection Agency. Details carbon generation intensity averages per state and region for electrical grid dispatching.
            </span>
          </li>
        </ul>
      </div>

    </div>
  );
};
