require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { syncDatabase } = require('./models');

const authRoutes = require('./routes/auth');
const organizationRoutes = require('./routes/organizations');
const featureFlagRoutes = require('./routes/featureFlags');
const userRoutes = require('./routes/users');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002'],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/organizations', organizationRoutes);
app.use('/api/feature-flags', featureFlagRoutes);
app.use('/api/users', userRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error' });
});

syncDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(` Backend running on http://localhost:${PORT}`);
    console.log(` Super Admin: ${process.env.SUPER_ADMIN_EMAIL}`);
  });
}).catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
