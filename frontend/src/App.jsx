import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';

// Import Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Courses from './pages/Courses';
import Lessons from './pages/Lessons';
import Quiz from './pages/Quiz';
import Chatbot from './pages/Chatbot';
import PhishingSimulator from './pages/PhishingSimulator';
import PhishingWarning from './pages/PhishingWarning';
import Reports from './pages/Reports';
import Certificates from './pages/Certificates';
import AdminPanel from './pages/AdminPanel';

// Main Layout Wrapper
const AppLayout = ({ children }) => {
  const token = localStorage.getItem('cybershield_token');
  
  return (
    <div className="min-h-screen bg-[#030712] cyber-gradient-bg flex flex-col">
      <Navbar />
      <div className="flex flex-1">
        {token && <Sidebar />}
        <main className={`flex-1 p-4 sm:p-6 lg:p-8 ${token ? 'md:ml-64' : ''} max-w-7xl mx-auto w-full transition-all duration-300`}>
          {children}
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<AppLayout><LandingPage /></AppLayout>} />
        <Route path="/login" element={<AppLayout><Login /></AppLayout>} />
        <Route path="/register" element={<AppLayout><Register /></AppLayout>} />
        
        {/* Fallback mock warning page (triggered by phishing simulation clicks) */}
        <Route path="/phishing-warning" element={<AppLayout><PhishingWarning /></AppLayout>} />

        {/* Protected Student / Learner Routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <AppLayout><Dashboard /></AppLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/courses" element={
          <ProtectedRoute>
            <AppLayout><Courses /></AppLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/lessons/:id" element={
          <ProtectedRoute>
            <AppLayout><Lessons /></AppLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/quiz/:courseId" element={
          <ProtectedRoute>
            <AppLayout><Quiz /></AppLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/chatbot" element={
          <ProtectedRoute>
            <AppLayout><Chatbot /></AppLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/phishing-simulator" element={
          <ProtectedRoute>
            <AppLayout><PhishingSimulator /></AppLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/reports" element={
          <ProtectedRoute>
            <AppLayout><Reports /></AppLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/certificates" element={
          <ProtectedRoute>
            <AppLayout><Certificates /></AppLayout>
          </ProtectedRoute>
        } />

        {/* Protected Trainer / Admin Console Routes */}
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={['ADMIN', 'TRAINER']}>
            <AppLayout><AdminPanel /></AppLayout>
          </ProtectedRoute>
        } />

        {/* Fallback redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
