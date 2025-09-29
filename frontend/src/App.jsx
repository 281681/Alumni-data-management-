import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Alumni from './pages/Alumni';
import Students from './pages/Students';
import Events from './pages/Events';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';
import Unauthorized from './pages/Unauthorized';
import AlumniDetail from './pages/AlumniDetail';
import StudentDetail from './pages/StudentDetail';
import AlumniCreate from './pages/AlumniCreate';
import Internships from './pages/Internships';
import InternshipDetail from './pages/InternshipDetail';
import EventDetail from './pages/EventDetail';
import About from './pages/About';
import StartupHub from './pages/StartupHub';
import Fundraising from './pages/Fundraising';

function App() {
  return (
    <AuthProvider>
      <ErrorBoundary>
        <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Layout><Home /></Layout>} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/alumni" element={<Layout><Alumni /></Layout>} />
        <Route path="/alumni/:id" element={<Layout><AlumniDetail /></Layout>} />
        <Route 
          path="/alumni/create" 
          element={
            <ProtectedRoute requiredRole="alumni">
              <Layout><AlumniCreate /></Layout>
            </ProtectedRoute>
          } 
        />
        <Route path="/students" element={<Layout><Students /></Layout>} />
        <Route path="/students/:id" element={<Layout><StudentDetail /></Layout>} />
        <Route path="/events" element={<Layout><Events /></Layout>} />
        <Route path="/events/:id" element={<Layout><EventDetail /></Layout>} />
        <Route path="/internships" element={<Layout><Internships /></Layout>} />
        <Route path="/internships/:id" element={<Layout><InternshipDetail /></Layout>} />
        <Route path="/about" element={<Layout><About /></Layout>} />
        <Route path="/startup-hub" element={<Layout><StartupHub /></Layout>} />
        <Route path="/fundraising" element={<Layout><Fundraising /></Layout>} />
        <Route path="/unauthorized" element={<Layout><Unauthorized /></Layout>} />
        
        {/* Protected Routes */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute requiredRole="admin">
              <Layout><Dashboard /></Layout>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute>
              <Layout><Profile /></Layout>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/settings" 
          element={
            <ProtectedRoute>
              <Layout><Settings /></Layout>
            </ProtectedRoute>
          } 
        />
        
        {/* 404 Route */}
        <Route path="/404" element={<Layout><NotFound /></Layout>} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
      </ErrorBoundary>
    </AuthProvider>
  );
}

export default App;
