import React from 'react';
import { Award, HelpCircle } from 'lucide-react';

interface MethodologyPanelProps {
  category: 'transport' | 'home' | 'food' | 'consumption' | 'total';
  onClose?: () => void;
}

export const MethodologyPanel: React.FC<MethodologyPanelProps> = ({ category, onClose }) => {
  const details = {
    transport: {
      title: 'Transport Footprint Math',
      formula: 'Commute Emissions (km/wk × 52 × factor) + Flights (count × avg_distance × factor)',
      factors: [
        'Petrol Car: 0.170 kg CO2e / km (DEFRA 2024)',
        'Diesel Car: 0.165 kg CO2e / km (DEFRA 2024)',
        'Electric EV: 0.050 kg CO2e / km (DEFRA 2024)',
        'Bus Transit: 0.100 kg CO2e / km (DEFRA 2024)',
        'Train Transit: 0.035 kg CO2e / km (DEFRA 2024)',
        'Short-Haul Flight: 0.150 kg CO2e / km (DEFRA 2024, avg 800 km)',
        'Long-Haul Flight: 0.190 kg CO2e / km (DEFRA 2024, avg 6,500 km)',
      ],
      description: 'Vehicle emissions include tailpipe and upstream fuel refinement (well-to-tank). Flight calculations incorporate radiative forcing (RF) to account for high-altitude warming effects.',
      source: 'UK Department for Environment, Food & Rural Affairs (DEFRA) 2024.'
    },
    home: {
      title: 'Home Energy Footprint Math',
      formula: '(Monthly Electricity kWh × 12 × grid_factor + Heating flat add-on) ÷ Household Size',
      factors: [
        'Grid Electricity Avg: 0.350 kg CO2e / kWh (US EPA eGRID)',
        'Natural Gas Heating: 2000 kg CO2e / year per home flat (DEFRA 2024)',
        'Other Heating: 1000 kg CO2e / year per home flat',
        'Electric Heating: 0 kg (Fully captured in utility bill kWh)',
      ],
      description: 'Electricity emissions are based on the regional carbon intensity of your electrical grid. Shared utilities (heating, baseline electricity) are divided equally among household members to avoid overcounting.',
      source: 'US Environmental Protection Agency (EPA) eGRID & UK DEFRA.'
    },
    food: {
      title: 'Dietary Footprint Math',
      formula: 'Annual baseline carbon cost per diet type',
      factors: [
        'Meat-Heavy Diet (≥100g meat/day): 3000 kg CO2e / year (Scarborough et al.)',
        'Average Diet (medium/low meat): 2200 kg CO2e / year (Scarborough et al.)',
        'Vegetarian Diet (no meat, has dairy): 1500 kg CO2e / year (Scarborough et al.)',
        'Vegan Diet (plant-based): 1000 kg CO2e / year (Scarborough et al.)',
      ],
      description: 'Dietary impacts capture the full lifecycle of food production, including agricultural methane emissions from livestock, feed logistics, fertilizer manufacturing, and soil depletion.',
      source: 'Scarborough et al. Nature Food study (2023) and Oxford University dataset.'
    },
    consumption: {
      title: 'Consumption Footprint Math',
      formula: 'Annual spending lifecycle category cost',
      factors: [
        'Low (minimal retail, repair, thrift): 500 kg CO2e / year',
        'Average (normal retail/fashion, replacement): 1500 kg CO2e / year',
        'High (frequent tech, active fashion, luxury): 3000 kg CO2e / year',
      ],
      description: 'Calculated using supply-chain spend-based lifecycle analysis (LCA). Covers raw material extraction, global freight, packaging manufacturing, retail storage, and end-of-life disposal.',
      source: 'DEFRA Spend-Based Environmentally Extended Input-Output model.'
    },
    total: {
      title: 'Footprint Summary & Confidence Range',
      formula: 'Sum of (Transport + Home + Food + Consumption) with Category-Specific Uncertainty Bounds',
      factors: [
        'Transport uncertainty: +/- 15%',
        'Home Energy uncertainty: +/- 20%',
        'Food uncertainty: +/- 10%',
        'Consumption uncertainty: +/- 25%',
      ],
      description: 'Rather than a false precision decimal value, Carbon Compass displays estimates in confidence ranges. Categories have varying levels of uncertainty based on supply chains and user estimation accuracy.',
      source: 'Carbon Compass calculation engine model aggregation.'
    }
  };

  const item = details[category];

  return (
    <div className="bg-sage-50 rounded-xl p-6 border border-sage-100 dark:bg-sage-950/40 dark:border-sage-800/80 animate-fade-in">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-2">
          <HelpCircle size={18} className="text-brand-600 dark:text-brand-400" />
          <h4 className="text-sm font-bold text-sage-900 dark:text-white">{item.title}</h4>
        </div>
        {onClose && (
          <button 
            onClick={onClose}
            className="text-xs font-semibold text-sage-400 hover:text-sage-600 cursor-pointer"
          >
            Hide
          </button>
        )}
      </div>

      <div className="space-y-4 text-xs">
        {/* Formula */}
        <div className="p-3 bg-white border border-sage-200/60 rounded-lg font-mono text-brand-700 dark:bg-sage-900 dark:border-sage-800 dark:text-brand-400 leading-normal">
          <span className="text-[10px] text-sage-400 font-bold block mb-1 uppercase">Formula:</span>
          {item.formula}
        </div>

        {/* Factors */}
        <div>
          <span className="text-[10px] text-sage-400 font-bold block mb-2 uppercase">Coefficients:</span>
          <ul className="space-y-1.5 list-disc list-inside text-sage-600 dark:text-sage-300">
            {item.factors.map((f, i) => (
              <li key={i} className="leading-tight">{f}</li>
            ))}
          </ul>
        </div>

        {/* Description */}
        <p className="text-sage-500 leading-relaxed dark:text-sage-400">
          {item.description}
        </p>

        {/* Source Citation */}
        <div className="flex items-center gap-1.5 pt-3 border-t border-sage-200/50 text-[10px] text-sage-400 font-medium dark:border-sage-800/50">
          <Award size={12} />
          <span>Source: <strong>{item.source}</strong></span>
        </div>
      </div>
    </div>
  );
};
