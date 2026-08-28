import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { db } from '../firebase';
import { ref, set } from 'firebase/database';

export default function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [role, setRole] = useState('job_seeker'); // Default role
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();

    if (password !== passwordConfirm) {
      return setError('Passwords do not match');
    }
    
    if (password.length < 6) {
      return setError('Password must be at least 6 characters');
    }

    try {
      setError('');
      setLoading(true);
      // 1. Create the user in Firebase Auth
      const userCredential = await signup(email, password);
      const user = userCredential.user;

      // 2. Save the user's profile to the Realtime Database
      await set(ref(db, 'users/' + user.uid), {
        email: user.email,
        role: role,
        createdAt: new Date().toISOString()
      });

      navigate('/'); // Redirect to dashboard after success
    } catch (err) {
      console.error("Signup error:", err);
      // Map Firebase error codes to user-friendly messages
      if (err.code === 'auth/email-already-in-use') {
        setError('This email is already registered. Please log in.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Please enter a valid email address.');
      } else if (err.code === 'auth/weak-password') {
        setError('Password is too weak. Please use a stronger password.');
      } else {
        setError(`Failed to create an account: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: '400px', margin: '40px auto', padding: '20px', border: '1px solid #eaeaea', borderRadius: '8px' }}>
      <h2 style={{ textAlign: 'center' }}>Sign Up</h2>
      {error && <div style={{ color: 'white', backgroundColor: '#e74c3c', padding: '10px', borderRadius: '4px', marginBottom: '15px', textAlign: 'center' }}>{error}</div>}
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <input 
          type="email" 
          placeholder="Email Address" 
          required 
          value={email} 
          onChange={(e) => setEmail(e.target.value)} 
          style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
        />
        <input 
          type="password" 
          placeholder="Password (Min 6 characters)" 
          required 
          value={password} 
          onChange={(e) => setPassword(e.target.value)} 
          style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
        />
        <input 
          type="password" 
          placeholder="Confirm Password" 
          required 
          value={passwordConfirm} 
          onChange={(e) => setPasswordConfirm(e.target.value)} 
          style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
        />
        
        <select 
          value={role} 
          onChange={(e) => setRole(e.target.value)}
          style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
        >
          <option value="job_seeker">I am looking for a job</option>
          <option value="employer">I want to hire people</option>
        </select>

        <button disabled={loading} type="submit" style={{ padding: '12px', cursor: loading ? 'not-allowed' : 'pointer', backgroundColor: '#3498db', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 'bold' }}>
          {loading ? 'Creating Account...' : 'Sign Up'}
        </button>
      </form>
      <div style={{ marginTop: '20px', textAlign: 'center' }}>
        Already have an account? <Link to="/login" style={{ color: '#3498db', textDecoration: 'none' }}>Log In</Link>
      </div>
    </div>
  );
}
