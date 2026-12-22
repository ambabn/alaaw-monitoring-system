const express = require('express');
const sql = require('mssql');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const UPLOADS_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR);

// SQL Server Configuration
const dbConfig = {
  user: 'sa',
  password: 'YOUR_SQL_PASSWORD', // SQL Server password yahan dalein
  server: 'localhost',           // Database server IP ya hostname
  database: 'AlaawMonitoringDB',
  options: {
    encrypt: false,
    trustServerCertificate: true
  }
};

let pool;
sql.connect(dbConfig)
  .then(p => {
    pool = p;
    console.log('✅ Connected to SQL Server (AlaawMonitoringDB)');
  })
  .catch(err => console.error('❌ SQL Connection Error:', err));

// Login API
app.post('/api/login', async (req, res) => {
  try {
    const { id, password } = req.body;
    const result = await pool.request()
      .input('id', sql.VarChar, id)
      .input('password', sql.VarChar, password)
      .query('SELECT id, role, name, ulb FROM Users WHERE id = @id AND password = @password');

    if (result.recordset.length === 0) {
      return res.status(401).json({ error: 'अमान्य User ID या Password!' });
    }
    res.json({ user: result.recordset[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get All Users
app.get('/api/users', async (req, res) => {
  try {
    const result = await pool.request().query('SELECT id, password, role, name, ulb FROM Users');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Change Password API
app.post('/api/change-password', async (req, res) => {
  try {
    const { id, currentPassword, newPassword, isAdminReset } = req.body;
    if (!isAdminReset) {
      const check = await pool.request()
        .input('id', sql.VarChar, id)
        .input('pw', sql.VarChar, currentPassword)
        .query('SELECT id FROM Users WHERE id = @id AND password = @pw');
      if (check.recordset.length === 0) {
        return res.status(400).json({ error: 'वर्तमान पासवर्ड गलत है!' });
      }
    }
    await pool.request()
      .input('id', sql.VarChar, id)
      .input('newPw', sql.VarChar, newPassword)
      .query('UPDATE Users SET password = @newPw WHERE id = @id');
    res.json({ status: 'success' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Initial Data
app.get('/api/data', async (req, res) => {
  try {
    const locRes = await pool.request().query('SELECT * FROM Locations ORDER BY ulb, name');
    const recRes = await pool.request().query('SELECT * FROM Records ORDER BY record_date, slot_id');

    const recordsByDate = {};
    recRes.recordset.forEach(r => {
      if (!recordsByDate[r.record_date]) recordsByDate[r.record_date] = [];
      recordsByDate[r.record_date].push({
        id: r.id,
        date: r.record_date,
        locId: r.loc_id,
        ulb: r.ulb,
        locationName: r.location_name,
        slotId: r.slot_id,
        time: r.upload_time,
        gps: r.gps,
        remarks: r.remarks,
        status: r.status,
        photoUrl: r.photo_url
      });
    });

    res.json({
      locations: locRes.recordset,
      recordsByDate
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add Custom Location
app.post('/api/locations', async (req, res) => {
  try {
    const { id, ulb, name, gps } = req.body;
    await pool.request()
      .input('id', sql.VarChar, id)
      .input('ulb', sql.VarChar, ulb)
      .input('name', sql.NVarChar, name)
      .input('gps', sql.VarChar, gps)
      .query('INSERT INTO Locations (id, ulb, name, gps) VALUES (@id, @ulb, @name, @gps)');
    res.json({ status: 'success', location: { id, ulb, name, gps } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Upload Photo & Record API
app.post('/api/records', async (req, res) => {
  try {
    const r = req.body;
    let finalPhotoUrl = r.photoUrl;

    if (r.photoUrl && r.photoUrl.startsWith('data:image/')) {
      const matches = r.photoUrl.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
      if (matches) {
        const ext = matches[1] === 'svg+xml' ? 'svg' : matches[1];
        const buffer = Buffer.from(matches[2], 'base64');
        const safeId = r.id.replace(/[^a-zA-Z0-9_-]/g, '_');
        const fileName = `${safeId}_${Date.now()}.${ext}`;
        fs.writeFileSync(path.join(UPLOADS_DIR, fileName), buffer);
        finalPhotoUrl = `/uploads/${fileName}`;
      }
    }

    const existing = await pool.request()
      .input('id', sql.VarChar, r.id)
      .query('SELECT id FROM Records WHERE id = @id');

    const reqDb = pool.request()
      .input('id', sql.VarChar, r.id)
      .input('date', sql.VarChar, r.date)
      .input('locId', sql.VarChar, r.locId)
      .input('ulb', sql.VarChar, r.ulb)
      .input('locName', sql.NVarChar, r.locationName)
      .input('slotId', sql.VarChar, r.slotId)
      .input('time', sql.VarChar, r.time)
      .input('gps', sql.VarChar, r.gps)
      .input('remarks', sql.NVarChar, r.remarks)
      .input('status', sql.VarChar, r.status || 'on-time')
      .input('photoUrl', sql.NVarChar, finalPhotoUrl);

    if (existing.recordset.length > 0) {
      await reqDb.query(`
        UPDATE Records SET
          upload_time = @time, gps = @gps, remarks = @remarks,
          status = @status, photo_url = @photoUrl
        WHERE id = @id
      `);
    } else {
      await reqDb.query(`
        INSERT INTO Records (id, record_date, loc_id, ulb, location_name, slot_id, upload_time, gps, remarks, status, photo_url)
        VALUES (@id, @date, @locId, @ulb, @locName, @slotId, @time, @gps, @remarks, @status, @photoUrl)
      `);
    }

    res.json({ status: 'success', photoUrl: finalPhotoUrl });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Alaaw Monitoring Server running on Port ${PORT}`);
});
