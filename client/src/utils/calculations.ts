import factors from '../data/emissionFactors.json';

export interface ProfileInput {
  transport_mode: string; // 'petrol_car' | 'diesel_car' | 'electric_car' | 'bus' | 'train' | 'none'
  weekly_car_km: number;
  flights_short_haul_per_year: number;
  flights_long_haul_per_year: number;
  home_energy_kwh_monthly: number;
  heating_type: string; // 'gas' | 'electric' | 'other'
  diet_type: string; // 'meat-heavy' | 'average' | 'vegetarian' | 'vegan'
  shopping_frequency: string; // 'low' | 'average' | 'high'
  household_size: number;
  region: string;
}

export interface FootprintResult {
  low: number;
  mid: number;
  high: number;
}

export interface CategoryBreakdown {
  transport: FootprintResult;
  home: FootprintResult;
  food: FootprintResult;
  consumption: FootprintResult;
  total: FootprintResult;
}

// 1. Transport Footprint Calculation
export function calculateTransportFootprint(input: Partial<ProfileInput>): FootprintResult {
  const mode = input.transport_mode || 'none';
  const weeklyKm = input.weekly_car_km || 0;
  const shortFlights = input.flights_short_haul_per_year || 0;
  const longFlights = input.flights_long_haul_per_year || 0;

  let commuteEmissions = 0;
  const annualCommuteKm = weeklyKm * 52;

  if (mode === 'petrol_car') {
    commuteEmissions = annualCommuteKm * factors.transport.car_petrol_km;
  } else if (mode === 'diesel_car') {
    commuteEmissions = annualCommuteKm * factors.transport.car_diesel_km;
  } else if (mode === 'electric_car') {
    commuteEmissions = annualCommuteKm * factors.transport.car_electric_km;
  } else if (mode === 'bus') {
    commuteEmissions = annualCommuteKm * factors.transport.bus_km;
  } else if (mode === 'train') {
    commuteEmissions = annualCommuteKm * factors.transport.train_km;
  }

  // Short haul average distance: 800 km per flight passenger-trip
  const shortFlightEmissions = shortFlights * 800 * factors.transport.flight_short_haul_km;
  // Long haul average distance: 6500 km per flight passenger-trip
  const longFlightEmissions = longFlights * 6500 * factors.transport.flight_long_haul_km;

  const mid = commuteEmissions + shortFlightEmissions + longFlightEmissions;

  // Transport uncertainty range: +/- 15%
  return {
    low: Math.round(mid * 0.85),
    mid: Math.round(mid),
    high: Math.round(mid * 1.15)
  };
}

// 2. Home Footprint Calculation
export function calculateHomeFootprint(input: Partial<ProfileInput>): FootprintResult {
  const monthlyKwh = input.home_energy_kwh_monthly || 0;
  const heating = input.heating_type || 'electric';
  const householdSize = Math.max(input.household_size || 1, 1);

  // Electricity footprint
  const electricityEmissions = monthlyKwh * 12 * factors.home_energy.electricity_kwh_grid_avg;

  // Heating footprint add-on (based on household averages, then divided by size)
  let heatingAddon = 0;
  if (heating === 'gas') {
    heatingAddon = 2000; // Average annual gas heating CO2e per home in kg
  } else if (heating === 'other') {
    heatingAddon = 1000; // Other average heating CO2e per home in kg
  }

  const totalHouseholdEmissions = electricityEmissions + heatingAddon;
  const mid = totalHouseholdEmissions / householdSize;

  // Home energy uncertainty range: +/- 20%
  return {
    low: Math.round(mid * 0.80),
    mid: Math.round(mid),
    high: Math.round(mid * 1.20)
  };
}

// 3. Food Footprint Calculation
export function calculateFoodFootprint(input: Partial<ProfileInput>): FootprintResult {
  const diet = input.diet_type || 'average';

  let mid = 0;
  if (diet === 'meat-heavy') {
    mid = factors.food.diet_meat_heavy_annual;
  } else if (diet === 'vegetarian') {
    mid = factors.food.diet_vegetarian_annual;
  } else if (diet === 'vegan') {
    mid = factors.food.diet_vegan_annual;
  } else {
    mid = factors.food.diet_average_annual;
  }

  // Food uncertainty range: +/- 10%
  return {
    low: Math.round(mid * 0.90),
    mid: Math.round(mid),
    high: Math.round(mid * 1.10)
  };
}

// 4. Consumption Footprint Calculation
export function calculateConsumptionFootprint(input: Partial<ProfileInput>): FootprintResult {
  const shopping = input.shopping_frequency || 'average';

  let mid = 0;
  if (shopping === 'low') {
    mid = factors.consumption.shopping_low_annual;
  } else if (shopping === 'high') {
    mid = factors.consumption.shopping_high_annual;
  } else {
    mid = factors.consumption.shopping_average_annual;
  }

  // Consumption uncertainty range: +/- 25%
  return {
    low: Math.round(mid * 0.75),
    mid: Math.round(mid),
    high: Math.round(mid * 1.25)
  };
}

// 5. Total Footprint Aggregations
export function calculateTotalFootprint(input: Partial<ProfileInput>): CategoryBreakdown {
  const transport = calculateTransportFootprint(input);
  const home = calculateHomeFootprint(input);
  const food = calculateFoodFootprint(input);
  const consumption = calculateConsumptionFootprint(input);

  return {
    transport,
    home,
    food,
    consumption,
    total: {
      low: transport.low + home.low + food.low + consumption.low,
      mid: transport.mid + home.mid + food.mid + consumption.mid,
      high: transport.high + home.high + food.high + consumption.high
    }
  };
}
