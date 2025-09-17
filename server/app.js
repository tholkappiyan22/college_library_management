require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const db = require('./models');
const { errorHandler } = require('./middlewares/errorHandler');
const { authenticate } = require('./middlewares/auth');

const app = express();

// ======================
// Configuration Constants
// ======================
const DB_PATH = path.resolve(__dirname, '../database.db');
const PORT = process.env.PORT || 5000;
const IS_DEV = process.env.NODE_ENV === 'development';

// ======================
// Database Initialization
// ======================
const initializeDatabase = async () => {
  try {
    // Ensure database file exists
    if (!fs.existsSync(DB_PATH)) {
      console.log('ℹ️ Creating new SQLite database file...');
      fs.closeSync(fs.openSync(DB_PATH, 'w'));
    }

    // Test connection
    await db.sequelize.authenticate();
    console.log('✅ Connected to database.db');
    
    // Get table info
    const [tables] = await db.sequelize.query(
      "SELECT name FROM sqlite_master WHERE type='table'"
    );
    console.log('📊 Existing tables:', tables.map(t => t.name).join(', ') || 'None');

    // Sync models
    const syncOptions = IS_DEV ? { alter: true } : { force: false };
    await db.sequelize.sync(syncOptions);
    console.log('🔄 Database synchronized');
  } catch (error) {
    console.error('❌ Database error:', error);
    process.exit(1);
  }
};

// ======================
// Security Middleware
// ======================
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:"]
    }
  }
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests, please try again later'
});

// ======================
// App Configuration
// ======================
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(IS_DEV ? 'dev' : 'combined'));
app.use(limiter);

// ======================
// Route Configuration
// ======================
app.use('/api/auth', require('./routes/auth'));
app.use('/api/books', authenticate, require('./routes/books'));
app.use('/api/users', authenticate, require('./routes/users'));

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    database: 'SQLite',
    path: DB_PATH,
    size: `${(fs.statSync(DB_PATH).size / 1024).toFixed(2)} KB`,
    environment: process.env.NODE_ENV || 'development'
  });
});

// 404 Handler
app.use((req, res, next) => {
  res.status(404).json({ message: 'Resource not found' });
});

// ======================
// Error Handling
// ======================
app.use(errorHandler);

// ======================
// Server Initialization
// ======================
const server = app.listen(PORT, async () => {
  await initializeDatabase();
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

// Graceful Shutdown
const shutdown = async () => {
  console.log('\n🛑 Shutting down gracefully...');
  server.close(async () => {
    try {
      await db.sequelize.close();
      console.log('✅ Database connection closed');
      process.exit(0);
    } catch (err) {
      console.error('❌ Error closing database connection:', err);
      process.exit(1);
    }
  });
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

module.exports = app;