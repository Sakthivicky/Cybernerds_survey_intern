const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require("dotenv");
const path = require('path');

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '.env'), override: true });

const app = express();

// Middleware
const allowedOrigins = ["http://localhost:3000", "http://127.0.0.1:3000"];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-WorkOS-User-Id", "X-User-Email"],
    credentials: true,
    optionsSuccessStatus: 200, // 👈 fixes iPhone Safari behavior
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Import routes
const surveyRoutes = require('./routes/surveyRoutes');
const companyRoutes = require('./routes/companyRoutes');
const clientRoutes = require('./routes/clientRoutes');
const questionRoutes = require('./routes/questionRoutes');
const domainRoutes = require("./routes/domainRoutes");
const companyDraftRoutes = require("./routes/companyDraftRoutes");
const adminRoutes = require("./routes/adminRoutes");
const answerRoutes = require("./routes/answerRoutes");

// Validate required env vars
const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URI || process.env.DATABASE_URL;
if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI is not set. Create backend/.env with MONGODB_URI=<your connection string>.');
  process.exit(1);
}

// MongoDB connection
console.log('🔗 Connecting to MongoDB host:', (() => {
  try {
    return new URL(MONGODB_URI).host;
  } catch {
    return 'unknown';
  }
})());

mongoose
  .connect(MONGODB_URI)
  .then(async () => {
    console.log('✅ Connected to MongoDB');
    try {
      const ClientAnswer = require('./models/ClientAnswer');
      if (ClientAnswer && ClientAnswer.collection) {
        await ClientAnswer.collection.dropIndex('clientId_1_questionId_1').catch(() => {});
      }
    } catch {}
  })
  .catch((error) => {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  });

// ✅ Register routes
app.use('/api/surveys', surveyRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/questions', questionRoutes);
app.use("/api/domains", domainRoutes);
app.use("/api/company-draft", companyDraftRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/answers", answerRoutes);

// ✅ Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'CyberNerds Survey API is running',
    timestamp: new Date().toISOString(),
  });
});

// ✅ Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    message: err.message,
  });
});

// ✅ 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Route not found',
    message: `Cannot ${req.method} ${req.originalUrl}`,
  });
});

// ✅ Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 API available at http://localhost:${PORT}/api`);
});


app.use((req, res, next) => {
  console.log(`➡️ ${req.method} ${req.originalUrl}`);
  next();
});
