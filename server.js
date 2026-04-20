require('dotenv').config();
const express = require('express');
const cors    = require('cors');

const enquiriesRouter = require('./routes/enquiries');
const adminRouter     = require('./routes/admin');

const app  = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? ['https://nayrarealttors.com', 'https://www.nayrarealttors.com']
    : ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/enquiries', enquiriesRouter);
app.use('/api/admin',     adminRouter);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((_req, res) => res.status(404).json({ error: 'Route not found' }));
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Nayra Realttors API running on http://localhost:${PORT}`);
});
