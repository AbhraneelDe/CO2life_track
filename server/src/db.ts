import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';

const dbPath = path.resolve(__dirname, '../database.sqlite');
const db = new sqlite3.Database(dbPath);

export const initDb = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // 1. Users Table
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT UNIQUE NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          household_size INTEGER DEFAULT 1,
          region TEXT DEFAULT 'Global'
        )
      `, (err) => { if (err) reject(err); });

      // 2. User Profile Table (onboarding answers)
      db.run(`
        CREATE TABLE IF NOT EXISTS user_profile (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER UNIQUE,
          transport_mode TEXT,
          weekly_car_km REAL DEFAULT 0,
          flights_short_haul_per_year INTEGER DEFAULT 0,
          flights_long_haul_per_year INTEGER DEFAULT 0,
          home_energy_kwh_monthly REAL DEFAULT 0,
          heating_type TEXT,
          diet_type TEXT,
          shopping_frequency TEXT,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `, (err) => { if (err) reject(err); });

      // 3. Footprint Estimates Table
      db.run(`
        CREATE TABLE IF NOT EXISTS footprint_estimates (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER,
          category TEXT NOT NULL,
          estimated_kg_co2e REAL NOT NULL,
          confidence_low REAL NOT NULL,
          confidence_high REAL NOT NULL,
          calculated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `, (err) => { if (err) reject(err); });

      // 4. Checkins Table
      db.run(`
        CREATE TABLE IF NOT EXISTS checkins (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER,
          question_key TEXT NOT NULL,
          answer TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `, (err) => { if (err) reject(err); });

      // 5. Actions Table (catalog)
      db.run(`
        CREATE TABLE IF NOT EXISTS actions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT UNIQUE NOT NULL,
          category TEXT NOT NULL,
          estimated_savings_kg_co2e_year REAL NOT NULL,
          effort_score INTEGER NOT NULL,
          description TEXT NOT NULL
        )
      `, (err) => { if (err) reject(err); });

      // 6. User Actions Table (tracking)
      db.run(`
        CREATE TABLE IF NOT EXISTS user_actions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER,
          action_id INTEGER,
          status TEXT NOT NULL, -- suggested / adopted / dismissed
          responded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY(action_id) REFERENCES actions(id) ON DELETE CASCADE,
          UNIQUE(user_id, action_id)
        )
      `, (err) => { if (err) reject(err); });

      // Seed Default Demo User
      db.run(`
        INSERT OR IGNORE INTO users (id, email, household_size, region)
        VALUES (1, 'demo@carboncompass.org', 1, 'US')
      `);

      // Seed Actions catalog
      const standardActions = [
        // Transport
        { title: 'Commute by Bicycle', category: 'transport', savings: 800, effort: 4, desc: 'Swap your short daily car commute for cycling or e-biking.' },
        { title: 'Work from Home 2 Days/Week', category: 'transport', savings: 600, effort: 2, desc: 'Work from home two days a week to cut down on commuting emissions.' },
        { title: 'Choose Train Over Short Flight', category: 'transport', savings: 300, effort: 3, desc: 'For regional trips, take the train instead of flying short-haul.' },
        { title: 'Drive Efficiently', category: 'transport', savings: 150, effort: 1, desc: 'Maintain correct tire pressure and drive at moderate speeds to save fuel.' },
        { title: 'Use Public Transit', category: 'transport', savings: 900, effort: 3, desc: 'Switch from driving a car to taking the bus or subway for commuting.' },
        { title: 'Carpool to Work', category: 'transport', savings: 450, effort: 2, desc: 'Share rides with colleagues to cut passenger vehicle emissions.' },
        { title: 'Switch to an Electric Vehicle', category: 'transport', savings: 2200, effort: 5, desc: 'Replace a petrol or diesel car with a battery electric vehicle.' },
        { title: 'Skip One Long-Haul Flight', category: 'transport', savings: 1600, effort: 4, desc: 'Opt for virtual meetings or a local vacation instead of a long-haul flight.' },

        // Home Energy
        { title: 'Lower Thermostat by 1°C', category: 'home_energy', savings: 200, effort: 1, desc: 'Reduce heating temperature slightly in winter and wear warm layers.' },
        { title: 'Switch to LED Lightbulbs', category: 'home_energy', savings: 100, effort: 1, desc: 'Replace old incandescent or halogen bulbs with energy-efficient LEDs.' },
        { title: 'Install a Smart Thermostat', category: 'home_energy', savings: 250, effort: 2, desc: 'Optimize heating and cooling schedules to match when you are home.' },
        { title: 'Insulate Attic & Drafts', category: 'home_energy', savings: 600, effort: 4, desc: 'Seal drafts around doors and add insulation to reduce heating loss.' },
        { title: 'Install Rooftop Solar Panels', category: 'home_energy', savings: 1800, effort: 5, desc: 'Generate your own renewable electricity by installing solar panels.' },
        { title: 'Air-Dry Laundry', category: 'home_energy', savings: 150, effort: 2, desc: 'Hang clothes to dry outside or on a rack instead of using a dryer.' },
        { title: 'Wash Clothes in Cold Water', category: 'home_energy', savings: 80, effort: 1, desc: 'Wash laundry at 30°C or colder to save water heating energy.' },
        { title: 'Unplug Standby Devices', category: 'home_energy', savings: 50, effort: 1, desc: 'Use smart power strips to completely cut power to idle electronics.' },

        // Food
        { title: 'Meatless Mondays', category: 'food', savings: 300, effort: 2, desc: 'Eliminate meat products from your diet one day per week.' },
        { title: 'Switch to a Vegetarian Diet', category: 'food', savings: 800, effort: 4, desc: 'Cut out all meat and fish from your diet, keeping dairy/eggs.' },
        { title: 'Switch to a Vegan Diet', category: 'food', savings: 1200, effort: 5, desc: 'Transition to a plant-based diet for the ultimate dietary carbon reduction.' },
        { title: 'Reduce Food Waste', category: 'food', savings: 250, effort: 2, desc: 'Plan meals, buy what you need, and compost organic scraps.' },
        { title: 'Buy Local & Seasonal Food', category: 'food', savings: 100, effort: 3, desc: 'Prioritize food produced in your region to cut down food-mile impacts.' },
        { title: 'Limit High-Impact Dairy', category: 'food', savings: 200, effort: 3, desc: 'Replace dairy milk and cheese with plant-based alternatives.' },
        { title: 'Compost Organic Waste', category: 'food', savings: 150, effort: 3, desc: 'Compost food scraps to prevent anaerobic landfill methane emissions.' },

        // Consumption
        { title: 'Buy Secondhand Clothes', category: 'consumption', savings: 200, effort: 2, desc: 'Purchase clothing from thrift stores or resale apps instead of buying fast fashion.' },
        { title: 'Avoid Single-Use Plastics', category: 'consumption', savings: 50, effort: 2, desc: 'Use reusable grocery bags, water bottles, and reusable containers.' },
        { title: 'Repair Before Replacing', category: 'consumption', savings: 150, effort: 3, desc: 'Fix damaged clothes, shoes, and appliances instead of discarding them.' },
        { title: 'Avoid Fast Fashion Retailers', category: 'consumption', savings: 300, effort: 3, desc: 'Focus on higher-quality, long-lasting garments rather than cheap micro-trends.' },
        { title: 'Opt for Paperless Billing', category: 'consumption', savings: 40, effort: 1, desc: 'Convert all accounts and subscriptions to digital delivery.' },
        { title: 'Choose Refurbished Electronics', category: 'consumption', savings: 250, effort: 3, desc: 'Select certified refurbished laptops or phones instead of buying brand new.' },
        { title: 'Borrow or Rent Rare Tools', category: 'consumption', savings: 80, effort: 2, desc: 'Rent tools or gardening gear rather than buying items you only use once a year.' }
      ];

      const stmt = db.prepare(`
        INSERT OR IGNORE INTO actions (title, category, estimated_savings_kg_co2e_year, effort_score, description)
        VALUES (?, ?, ?, ?, ?)
      `);

      for (const act of standardActions) {
        stmt.run(act.title, act.category, act.savings, act.effort, act.desc);
      }

      stmt.finalize((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  });
};

export const query = (sql: string, params: any[] = []): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

export const run = (sql: string, params: any[] = []): Promise<sqlite3.RunResult> => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};

export const get = (sql: string, params: any[] = []): Promise<any> => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};
