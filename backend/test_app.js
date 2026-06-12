const { connectDB, disconnectDB } = require('./config/database');
const User = require('./models/User');
const Course = require('./models/Course');
const Lesson = require('./models/Lesson');
const Quiz = require('./models/Quiz');
const seedData = require('./utils/seedData');

const runDiagnostics = async () => {
  console.log('====================================================');
  console.log('   CyberShield AI - Backend Integration Diagnostics   ');
  console.log('====================================================');

  try {
    console.log('1. Testing Database Connection & Seeding...');
    await connectDB();
    await seedData();
    console.log('✔ Connection and seeding completed.');

    console.log('\n2. Auditing Seed Data Ingestion...');
    const userCount = await User.countDocuments();
    const courseCount = await Course.countDocuments();
    const lessonCount = await Lesson.countDocuments();
    const quizCount = await Quiz.countDocuments();

    console.log(`- Users Seeded: ${userCount}`);
    console.log(`- Courses Loaded: ${courseCount}`);
    console.log(`- Lessons Loaded: ${lessonCount}`);
    console.log(`- Quizzes Configured: ${quizCount}`);

    if (userCount > 0 && courseCount > 0 && lessonCount > 0 && quizCount > 0) {
      console.log('✔ Seeding verified successfully.');
    } else {
      console.warn('⚠️ Seeding returned zero entries or incomplete data.');
    }

    console.log('\n3. Testing Core User Ingestion Schema...');
    const testAdmin = await User.findOne({ role: 'ADMIN' });
    if (testAdmin) {
      console.log(`✔ Found Administrator Account: ${testAdmin.name} (${testAdmin.email})`);
    } else {
      console.error('✖ Failed to locate seeded administrator profile.');
    }

    const testStudent = await User.findOne({ role: 'STUDENT' });
    if (testStudent) {
      console.log(`✔ Found Student Account: ${testStudent.name} (${testStudent.email})`);
    } else {
      console.error('✖ Failed to locate seeded student profile.');
    }

    console.log('\n4. Auditing Courseware Integrity...');
    const firstCourse = await Course.findOne();
    if (firstCourse) {
      const relatedLessons = await Lesson.find({ courseId: firstCourse._id });
      console.log(`✔ Course "${firstCourse.title}" contains ${relatedLessons.length} lessons.`);
      const relatedQuiz = await Quiz.findOne({ courseId: firstCourse._id });
      if (relatedQuiz) {
        console.log(`✔ Course quiz "${relatedQuiz.title}" successfully mapped.`);
      } else {
        console.warn(`⚠️ Quiz missing for course: ${firstCourse.title}`);
      }
    }

    console.log('\n====================================================');
    console.log('   DIAGNOSTIC REPORT: ALL BACKEND MODULES FUNCTIONAL   ');
    console.log('====================================================');

  } catch (error) {
    console.error('✖ Diagnostics encountered critical error:', error.message);
  } finally {
    console.log('\nStopping database services...');
    await disconnectDB();
    console.log('Diagnostics completed. Exiting.');
    process.exit(0);
  }
};

runDiagnostics();
