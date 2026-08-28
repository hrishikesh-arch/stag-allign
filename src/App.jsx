import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Signup from './components/Signup';
import Login from './components/Login';
import ProfileForm from './components/ProfileForm'; // <-- Imported Profile Form
import ResumeAnalyzer from './components/ResumeAnalyzer'; // <-- Imported Resume Analyzer
import JobMatches from './components/JobMatches'; // <-- Imported Job Matcher
import { db } from './firebase';
import { ref, onValue } from 'firebase/database';

// A simple dashboard component to test the protected route
function Dashboard() {
  const { currentUser, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  
  useEffect(() => {
    if (currentUser) {
      const userRef = ref(db, 'users/' + currentUser.uid);
      const unsubscribe = onValue(userRef, (snapshot) => {
        const data = snapshot.val();
        setProfile(data);
      });
      return () => unsubscribe();
    }
  }, [currentUser]);

  return (
    <div style={{ maxWidth: '600px', margin: '40px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
      <h1>Dashboard (Protected)</h1>
      <p>Welcome, {currentUser.email}!</p>
      
      {profile && (
        <div style={{ padding: '15px', backgroundColor: '#f9f9f9', borderRadius: '5px', marginBottom: '20px' }}>
          <strong>Your Profile Data from Realtime Database:</strong>
          <p>Role: <span style={{ color: '#2ecc71', fontWeight: 'bold' }}>{profile.role === 'job_seeker' ? 'Job Seeker' : 'Employer'}</span></p>
          <p>Account Created: {new Date(profile.createdAt).toLocaleDateString()}</p>
        </div>
      )}
      
      <div style={{ display: 'flex', gap: '10px', marginTop: '20px', flexWrap: 'wrap' }}>
        <Link to="/profile" style={{ padding: '10px', backgroundColor: '#000', color: 'white', textDecoration: 'none', borderRadius: '4px' }}>
          Complete Full Profile
        </Link>
        <Link to="/analyze" style={{ padding: '10px', backgroundColor: '#3b82f6', color: 'white', textDecoration: 'none', borderRadius: '4px' }}>
          Analyze My Resume
        </Link>
        <Link to="/jobs" style={{ padding: '10px', backgroundColor: '#10b981', color: 'white', textDecoration: 'none', borderRadius: '4px' }}>
          Find Live Jobs
        </Link>
        <button 
          onClick={logout} 
          style={{ padding: '10px', backgroundColor: '#e74c3c', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          Log Out
        </button>
      </div>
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
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/dashboard" style={{ display: 'inline-block', padding: '10px 20px', backgroundColor: '#3498db', color: 'white', textDecoration: 'none', borderRadius: '4px' }}>
              Go to Dashboard
            </Link>
            <Link to="/profile" style={{ display: 'inline-block', padding: '10px 20px', backgroundColor: '#000', color: 'white', textDecoration: 'none', borderRadius: '4px' }}>
              Fill Profile Data
            </Link>
            <Link to="/analyze" style={{ display: 'inline-block', padding: '10px 20px', backgroundColor: '#3b82f6', color: 'white', textDecoration: 'none', borderRadius: '4px' }}>
              Analyze Resume
            </Link>
            <Link to="/jobs" style={{ display: 'inline-block', padding: '10px 20px', backgroundColor: '#10b981', color: 'white', textDecoration: 'none', borderRadius: '4px' }}>
              Live Jobs
            </Link>
          </div>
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
          <Route path="/profile" element={<ProfileForm />} />
          <Route path="/analyze" element={<ResumeAnalyzer />} />
          <Route path="/jobs" element={<JobMatches />} />
          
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
