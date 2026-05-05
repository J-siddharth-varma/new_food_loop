import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      // Store basic user data in localStorage
      localStorage.setItem('foodloop_user', JSON.stringify(data.user));
      
      // Route based on role
      if (data.user.role === 'Donor') {
        navigate('/donor-dashboard');
      } else if (data.user.role === 'NGO') {
        navigate('/ngo-dashboard');
      } else if (data.user.role === 'Volunteer') {
        navigate('/volunteer-dashboard');
      } else {
        navigate('/'); // Fallback
      }
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md w-[380px] z-10">
      {/* Brand Logo */}
      <div className="absolute top-6 left-8 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-ngo-purple to-pink-500 flex items-center justify-center font-bold text-sm shadow-[0_0_15px_rgba(168,85,247,0.4)] text-white">
          FL
        </div>
        <span className="font-extrabold text-xl tracking-tight text-white">Food Loop</span>
      </div>

      <div className="text-center mb-8">
        <h1 className="text-[32px] font-extrabold tracking-tight mb-1">Welcome Back</h1>
        <p className="text-[14px] font-medium text-gray-400">Sign in to continue your mission</p>
      </div>

      <div className="bg-card-bg border border-white/5 rounded-2xl p-7 shadow-2xl flex flex-col gap-6">
        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-400 text-xs p-3 rounded-xl text-center">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1.5 ml-1">Username</label>
            <input 
              type="text" 
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              placeholder="Enter your username" 
              className="input-field font-medium placeholder:font-normal" 
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1.5 ml-1">Password</label>
            <input 
              type="password" 
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="••••••••" 
              className="input-field font-mono placeholder:font-sans" 
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary mt-1 shadow-[0_4px_20px_rgba(168,85,247,0.4)] disabled:opacity-50">
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="text-center border-t border-white/5 pt-5">
          <p className="text-[12px] font-medium text-gray-500 mb-3">Don't have an account?</p>
          <Link to="/signup" className="block w-full py-3 rounded-xl border border-white/10 hover:border-white/30 text-[14px] font-semibold transition-colors bg-white/5 hover:bg-white/10">
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
