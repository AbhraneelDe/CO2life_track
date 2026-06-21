import express from 'express';
import cors from 'cors';
import { initDb, query, run, get } from './db';
import path from 'path';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Initialize Database before starting the server
initDb()
  .then(() => {
    console.log('Database initialized successfully.');
    app.listen(PORT, () => {
      console.log(`Carbon Compass server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });

// --- API ROUTES ---

// 1. Get User Profile & Latest Estimates
app.get('/api/profile', async (req, res) => {
  try {
    const userId = 1; // MVP uses single demo user
    const profile = await get('SELECT * FROM user_profile WHERE user_id = ?', [userId]);
    const estimates = await query(
      `SELECT category, estimated_kg_co2e, confidence_low, confidence_high, calculated_at 
       FROM footprint_estimates 
       WHERE user_id = ? 
       ORDER BY calculated_at DESC LIMIT 4`, 
      [userId]
    );
    res.json({ profile: profile || null, estimates });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 2. Save Onboarding Profile & Initial/Updated Estimates
app.post('/api/profile', async (req, res) => {
  try {
    const userId = 1;
    const { 
      transport_mode, 
      weekly_car_km, 
      flights_short_haul_per_year, 
      flights_long_haul_per_year, 
      home_energy_kwh_monthly, 
      heating_type, 
      diet_type, 
      shopping_frequency,
      estimates // array of { category, estimated_kg_co2e, confidence_low, confidence_high }
    } = req.body;

    // Check if user has profile
    const existing = await get('SELECT id FROM user_profile WHERE user_id = ?', [userId]);

    if (existing) {
      await run(
        `UPDATE user_profile SET 
          transport_mode = ?, 
          weekly_car_km = ?, 
          flights_short_haul_per_year = ?, 
          flights_long_haul_per_year = ?, 
          home_energy_kwh_monthly = ?, 
          heating_type = ?, 
          diet_type = ?, 
          shopping_frequency = ?,
          updated_at = CURRENT_TIMESTAMP
         WHERE user_id = ?`,
        [
          transport_mode, 
          weekly_car_km, 
          flights_short_haul_per_year, 
          flights_long_haul_per_year, 
          home_energy_kwh_monthly, 
          heating_type, 
          diet_type, 
          shopping_frequency, 
          userId
        ]
      );
    } else {
      await run(
        `INSERT INTO user_profile (
          user_id, transport_mode, weekly_car_km, flights_short_haul_per_year, 
          flights_long_haul_per_year, home_energy_kwh_monthly, heating_type, 
          diet_type, shopping_frequency
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId, transport_mode, weekly_car_km, flights_short_haul_per_year, 
          flights_long_haul_per_year, home_energy_kwh_monthly, heating_type, 
          diet_type, shopping_frequency
        ]
      );
    }

    // Insert new footprint estimates for historical trends
    if (estimates && Array.isArray(estimates)) {
      const timestamp = new Date().toISOString();
      for (const est of estimates) {
        await run(
          `INSERT INTO footprint_estimates 
           (user_id, category, estimated_kg_co2e, confidence_low, confidence_high, calculated_at)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [userId, est.category, est.estimated_kg_co2e, est.confidence_low, est.confidence_high, timestamp]
        );
      }
    }

    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Get Recommendations Catalog with user's status
app.get('/api/actions', async (req, res) => {
  try {
    const userId = 1;
    const actions = await query(
      `SELECT a.*, COALESCE(ua.status, 'suggested') as status 
       FROM actions a
       LEFT JOIN user_actions ua ON a.id = ua.action_id AND ua.user_id = ?`,
      [userId]
    );
    res.json(actions);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 4. Update status of recommended action
app.post('/api/actions/:actionId/status', async (req, res) => {
  try {
    const userId = 1;
    const actionId = parseInt(req.params.actionId);
    const { status } = req.body; // 'adopted' or 'dismissed' or 'suggested'

    await run(
      `INSERT INTO user_actions (user_id, action_id, status, responded_at)
       VALUES (?, ?, ?, CURRENT_TIMESTAMP)
       ON CONFLICT(user_id, action_id) DO UPDATE SET status = ?, responded_at = CURRENT_TIMESTAMP`,
      [userId, actionId, status, status]
    );

    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 5. Get Wins / Adopted Actions
app.get('/api/wins', async (req, res) => {
  try {
    const userId = 1;
    const wins = await query(
      `SELECT ua.responded_at, a.title, a.category, a.estimated_savings_kg_co2e_year
       FROM user_actions ua
       JOIN actions a ON ua.action_id = a.id
       WHERE ua.user_id = ? AND ua.status = 'adopted'
       ORDER BY ua.responded_at DESC`,
      [userId]
    );
    res.json(wins);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 6. Get Checkins history
app.get('/api/checkins', async (req, res) => {
  try {
    const userId = 1;
    const checkins = await query(
      'SELECT * FROM checkins WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    res.json(checkins);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 7. Submit Check-in and save/update estimate
app.post('/api/checkins', async (req, res) => {
  try {
    const userId = 1;
    const { question_key, answer, profileUpdates, estimates } = req.body;

    // Log the checkin
    await run(
      'INSERT INTO checkins (user_id, question_key, answer) VALUES (?, ?, ?)',
      [userId, question_key, answer]
    );

    // Apply profile updates if any (e.g. checking in changes weekly_car_km or flights)
    if (profileUpdates && Object.keys(profileUpdates).length > 0) {
      const keys = Object.keys(profileUpdates);
      const setClause = keys.map(k => `${k} = ?`).join(', ');
      const values = keys.map(k => profileUpdates[k]);
      values.push(userId);

      await run(
        `UPDATE user_profile SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?`,
        values
      );
    }

    // Insert new footprint estimates for historical trends
    if (estimates && Array.isArray(estimates)) {
      const timestamp = new Date().toISOString();
      for (const est of estimates) {
        await run(
          `INSERT INTO footprint_estimates 
           (user_id, category, estimated_kg_co2e, confidence_low, confidence_high, calculated_at)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [userId, est.category, est.estimated_kg_co2e, est.confidence_low, est.confidence_high, timestamp]
        );
      }
    }

    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 8. Get Footprint trends over time (for line chart)
app.get('/api/trends', async (req, res) => {
  try {
    const userId = 1;
    const trends = await query(
      `SELECT category, estimated_kg_co2e, confidence_low, confidence_high, calculated_at 
       FROM footprint_estimates 
       WHERE user_id = ? 
       ORDER BY calculated_at ASC`, 
      [userId]
    );
    res.json(trends);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 9. Serve static assets in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../../client/dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../../client/dist/index.html'));
  });
}
