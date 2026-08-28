import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Signup from './components/Signup';
import Login from './components/Login';

// A simple dashboard component to test the protected route
function Dashboard() {
  const { currentUser, logout } = useAuth();
  
  return (
    <div style={{ maxWidth: '600px', margin: '40px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
      <h1>Dashboard (Protected)</h1>
      <p>Welcome, {currentUser.email}!</p>
      <button 
        onClick={logout} 
        style={{ padding: '10px', backgroundColor: '#e74c3c', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
      >
        Log Out
      </button>
    </div>
  );
}

// A simple home component
function Home() {
  const { currentUser } = useAuth();
  
  return (
    <div style={{ maxWidth: '600px', margin: '40px auto', padding: '20px', textAlign: 'center' }}>
      <h1>Job Portal Authentication Demo</h1>
      {currentUser ? (
        <div>
          <p>You are logged in as {currentUser.email}</p>
          <Link to="/dashboard" style={{ display: 'inline-block', padding: '10px 20px', backgroundColor: '#3498db', color: 'white', textDecoration: 'none', borderRadius: '4px' }}>
            Go to Dashboard
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
          <Link to="/login" style={{ padding: '10px 20px', backgroundColor: '#2ecc71', color: 'white', textDecoration: 'none', borderRadius: '4px' }}>
            Log In
          </Link>
          <Link to="/signup" style={{ padding: '10px 20px', backgroundColor: '#3498db', color: 'white', textDecoration: 'none', borderRadius: '4px' }}>
            Sign Up
          </Link>
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          
          {/* Protected Route Example */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
