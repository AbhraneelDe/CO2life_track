import { describe, it, expect } from 'vitest';
import { 
  calculateTransportFootprint, 
  calculateHomeFootprint, 
  calculateFoodFootprint, 
  calculateConsumptionFootprint,
  calculateTotalFootprint
} from './calculations';

describe('Carbon Footprint Calculations Engine', () => {

  // --- 1. TRANSPORT TESTS ---
  describe('calculateTransportFootprint', () => {
    it('handles typical transport inputs correctly (150km/wk petrol car, 2 short flights, 1 long flight)', () => {
      const result = calculateTransportFootprint({
        transport_mode: 'petrol_car',
        weekly_car_km: 150,
        flights_short_haul_per_year: 2,
        flights_long_haul_per_year: 1
      });

      // Expected mid:
      // Car: 150 km * 52 weeks * 0.170 kg/km = 1326 kg CO2e
      // Short Flights: 2 flights * 800 km * 0.150 kg/km = 240 kg CO2e
      // Long Flights: 1 flight * 6500 km * 0.190 kg/km = 1235 kg CO2e
      // Total Mid = 1326 + 240 + 1235 = 2801 kg CO2e
      expect(result.mid).toBe(2801);
      expect(result.low).toBe(Math.round(2801 * 0.85)); // 2381
      expect(result.high).toBe(Math.round(2801 * 1.15)); // 3221
    });

    it('handles zero case (no commute, no flights)', () => {
      const result = calculateTransportFootprint({
        transport_mode: 'none',
        weekly_car_km: 0,
        flights_short_haul_per_year: 0,
        flights_long_haul_per_year: 0
      });
      expect(result.mid).toBe(0);
      expect(result.low).toBe(0);
      expect(result.high).toBe(0);
    });

    it('handles extreme/high inputs (1000km/wk diesel car, 10 short flights, 5 long flights)', () => {
      const result = calculateTransportFootprint({
        transport_mode: 'diesel_car',
        weekly_car_km: 1000,
        flights_short_haul_per_year: 10,
        flights_long_haul_per_year: 5
      });
      // Car: 1000 * 52 * 0.165 = 8580
      // Short flights: 10 * 800 * 0.150 = 1200
      // Long flights: 5 * 6500 * 0.190 = 6175
      // Total Mid = 8580 + 1200 + 6175 = 15955
      expect(result.mid).toBe(15955);
      expect(result.low).toBe(Math.round(15955 * 0.85));
      expect(result.high).toBe(Math.round(15955 * 1.15));
    });
  });

  // --- 2. HOME ENERGY TESTS ---
  describe('calculateHomeFootprint', () => {
    it('handles typical home inputs correctly (300 kWh/mo, gas heating, 3 household size)', () => {
      const result = calculateHomeFootprint({
        home_energy_kwh_monthly: 300,
        heating_type: 'gas',
        household_size: 3
      });
      // Electricity: 300 * 12 * 0.350 = 1260 kg
      // Gas Heating: 2000 kg flat add-on
      // Total household: 1260 + 2000 = 3260 kg
      // Shared mid: 3260 / 3 = 1086.67 => 1087 kg
      expect(result.mid).toBe(1087);
      expect(result.low).toBe(869); 
      expect(result.high).toBe(1304);
    });

    it('handles zero electricity and electric heating (no add-on)', () => {
      const result = calculateHomeFootprint({
        home_energy_kwh_monthly: 0,
        heating_type: 'electric',
        household_size: 1
      });
      expect(result.mid).toBe(0);
      expect(result.low).toBe(0);
      expect(result.high).toBe(0);
    });

    it('handles large household size scaling and electric heating (500 kWh/mo, electric, 5 household size)', () => {
      const result = calculateHomeFootprint({
        home_energy_kwh_monthly: 500,
        heating_type: 'electric',
        household_size: 5
      });
      // Electricity: 500 * 12 * 0.350 = 2100 kg
      // Gas heating: 0 kg
      // Shared mid: 2100 / 5 = 420 kg
      expect(result.mid).toBe(420);
    });
  });

  // --- 3. FOOD TESTS ---
  describe('calculateFoodFootprint', () => {
    it('returns meat-heavy carbon factor', () => {
      const result = calculateFoodFootprint({ diet_type: 'meat-heavy' });
      expect(result.mid).toBe(3000);
      expect(result.low).toBe(Math.round(3000 * 0.90));
      expect(result.high).toBe(Math.round(3000 * 1.10));
    });

    it('returns average diet factor by default', () => {
      const result = calculateFoodFootprint({});
      expect(result.mid).toBe(2200);
    });

    it('returns vegan carbon factor', () => {
      const result = calculateFoodFootprint({ diet_type: 'vegan' });
      expect(result.mid).toBe(1000);
    });
  });

  // --- 4. CONSUMPTION TESTS ---
  describe('calculateConsumptionFootprint', () => {
    it('returns low shopping factor', () => {
      const result = calculateConsumptionFootprint({ shopping_frequency: 'low' });
      expect(result.mid).toBe(500);
      expect(result.low).toBe(Math.round(500 * 0.75));
      expect(result.high).toBe(Math.round(500 * 1.25));
    });

    it('returns high shopping factor', () => {
      const result = calculateConsumptionFootprint({ shopping_frequency: 'high' });
      expect(result.mid).toBe(3000);
    });

    it('returns average shopping factor by default', () => {
      const result = calculateConsumptionFootprint({});
      expect(result.mid).toBe(1500);
    });
  });

  // --- 5. TOTAL FOOTPRINT AGGREGATION TESTS ---
  describe('calculateTotalFootprint', () => {
    it('aggregates all categories correctly', () => {
      const input = {
        transport_mode: 'electric_car',
        weekly_car_km: 100,
        flights_short_haul_per_year: 1,
        flights_long_haul_per_year: 0,
        home_energy_kwh_monthly: 200,
        heating_type: 'other',
        diet_type: 'vegetarian',
        shopping_frequency: 'low',
        household_size: 2
      };

      const breakdown = calculateTotalFootprint(input);

      // Calculations:
      // Transport:
      // - Commute: 100 * 52 * 0.050 = 260
      // - Flights: 1 * 800 * 0.150 + 0 = 120
      // - Transport Mid = 380 kg
      // - Transport Low = Math.round(380 * 0.85) = 323
      // - Transport High = Math.round(380 * 1.15) = 437

      // Home:
      // - Electricity: 200 * 12 * 0.350 = 840
      // - Heating addon ('other'): 1000
      // - Household size: 2
      // - Home Mid = (840 + 1000) / 2 = 920 kg
      // - Home Low = Math.round(920 * 0.8) = 736
      // - Home High = Math.round(920 * 1.2) = 1104

      // Food:
      // - Vegetarian Mid = 1500 kg
      // - Food Low = 1350, High = 1650

      // Consumption:
      // - Low Mid = 500 kg
      // - Consumption Low = 375, High = 625

      // Totals:
      // Mid: 380 + 920 + 1500 + 500 = 3300
      // Low: 323 + 736 + 1350 + 375 = 2784
      // High: 437 + 1104 + 1650 + 625 = 3816

      expect(breakdown.transport.mid).toBe(380);
      expect(breakdown.home.mid).toBe(920);
      expect(breakdown.food.mid).toBe(1500);
      expect(breakdown.consumption.mid).toBe(500);

      expect(breakdown.total.mid).toBe(3300);
      expect(breakdown.total.low).toBe(2784);
      expect(breakdown.total.high).toBe(3816);
    });
  });
});
