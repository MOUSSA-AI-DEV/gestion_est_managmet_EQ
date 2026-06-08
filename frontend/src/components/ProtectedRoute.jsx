import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = ({ allowedRoles, children }) => {
  const { user, loading, hasRole } = useContext(AuthContext);

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center' }}>
        <p>Loading...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const isAuthorized = allowedRoles.some(role => hasRole(role));
    if (!isAuthorized) {
      return <Navigate to="/control-plans" replace />;
    }
  }

  // If children are passed (used as wrapper), render them; otherwise render Outlet (route wrapper)
  return children ? children : <Outlet />;
};

export default ProtectedRoute;
