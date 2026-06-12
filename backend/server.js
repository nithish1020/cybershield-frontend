const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB } = require('./config/database');
const { errorHandler } = require('./middleware/errorMiddleware');
const Course = require('./models/Course');
const seedData = require('./utils/seedData');

// Load env variables
dotenv.config();

// Create Express app
const app = express();

// Enable CORS
app.use(cors({
  origin: '*', // Allow all origins for local hackathon demo
  credentials: true
}));

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: false, limit: '10mb' }));

// Mount API routers
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/courses', require('./routes/courseRoutes'));
app.use('/api/lessons', require('./routes/lessonRoutes'));
app.use('/api/quizzes', require('./routes/quizRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));
app.use('/api/certificates', require('./routes/certificateRoutes'));
app.use('/api/phishing', require('./routes/phishingRoutes'));
app.use('/api/chat', require('./routes/chatRoutes'));

// Root endpoint status check
app.get('/health', (req, res) => {
  res.json({ success: true, status: 'CyberShield AI API is healthy and running.' });
});

// Fallback error handler middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Connect to Database and start server
const startServer = async () => {
  try {
    await connectDB();

    // Check if courses exist; if not, automatically seed the database
    const courseCount = await Course.countDocuments();
    if (courseCount === 0) {
      console.log('Database appears empty. Running automatic database seeder...');
      await seedData();
    } else {
      console.log(`Database already has ${courseCount} courses loaded.`);
    }

    app.listen(PORT, () => {
      console.log(`====================================================`);
      console.log(`  CyberShield AI Backend Server Running on Port ${PORT}`);
      console.log(`  Health check: http://localhost:${PORT}/health`);
      console.log(`====================================================`);
    });
  } catch (err) {
    console.error('Server boot failed:', err.message);
    process.exit(1);
  }
};

startServer();
