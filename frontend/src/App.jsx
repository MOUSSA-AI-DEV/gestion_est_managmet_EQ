import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { ToastProvider } from './components/Toast';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Equipments from './pages/Equipments';
import ControlPlans from './pages/ControlPlans';
import Controls from './pages/Controls';
import Users from './pages/Users';

function App() {
  return (
    <ToastProvider>
    <Routes>
      <Route path="/login" element={<Login />} />
      
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          {/* Dashboard only for admin and planner */}
          <Route 
            path="/" 
            element={
              <ProtectedRoute allowedRoles={['admin', 'planner']}>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/equipments" 
            element={
              <ProtectedRoute allowedRoles={['admin', 'planner', 'consultant']}>
                <Equipments />
              </ProtectedRoute>
            } 
          />

          <Route path="/control-plans" element={<ControlPlans />} />
          <Route path="/controls" element={<Controls />} />
          <Route 
            path="/users" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Users />
              </ProtectedRoute>
            } 
          />
        </Route>
      </Route>

      {/* Fallback route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </ToastProvider>
  );
}

export default App;
