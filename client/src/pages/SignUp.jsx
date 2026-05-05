import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, ArrowLeft } from 'lucide-react';
import { indiaLocations } from '../utils/indiaLocations';

const SignUp = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    phoneNumber: '',
    role: 'Donor',
    state: '',
    district: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Derive districts from utility mapping based on currently selected State.
  const districtOptions = formData.state && indiaLocations[formData.state] ? indiaLocations[formData.state] : [];

  const handleChange = (e) => {
    if (e.target.name === 'state') {
      // If state changes, clear out district since old district may be invalid
      setFormData({ ...formData, state: e.target.value, district: '' });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleRoleChange = (role) => {
    setFormData({ ...formData, role });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      alert('Account created successfully! Please sign in.');
      navigate('/login');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md w-[400px] z-10">
      {/* Brand Logo */}
      <div className="absolute top-6 left-8 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-ngo-purple to-pink-500 flex items-center justify-center font-bold text-sm shadow-[0_0_15px_rgba(168,85,247,0.4)] text-white">
          FL
        </div>
        <span className="font-extrabold text-xl tracking-tight text-white">Food Loop</span>
      </div>

      <Link to="/login" className="absolute top-8 right-8 flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-white transition-colors">
        <ArrowLeft size={16} /> Back to Login
      </Link>

      <div className="text-center mb-6">
        <h1 className="text-[32px] font-extrabold tracking-tight mb-1">Join Food Loop</h1>
        <p className="text-[13px] font-medium text-gray-400">Be part of the zero hunger movement</p>
      </div>

      <div className="bg-card-bg border border-white/5 rounded-2xl p-6 shadow-2xl relative">
        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-400 text-xs p-3 rounded-xl text-center mb-4">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1.5 ml-1">Username</label>
            <input type="text" name="username" value={formData.username} onChange={handleChange} required className="input-field" />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1.5 ml-1">Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required className="input-field" />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1.5 ml-1">Password</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} required className="input-field font-mono" />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1.5 ml-1">Phone Number</label>
            <input type="tel" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} required className="input-field" placeholder="10-digit number" />
          </div>

          <div className="mt-2 text-center">
            <label className="block text-[11px] font-bold tracking-wider text-white mb-3">I want to join as a...</label>
            <div className="flex gap-2">
              <button 
                type="button" 
                onClick={() => handleRoleChange('Donor')}
                className={`role-btn donor ${formData.role === 'Donor' ? 'active' : ''}`}
              >
                Donor
              </button>
              <button 
                type="button" 
                onClick={() => handleRoleChange('NGO')}
                className={`role-btn ngo ${formData.role === 'NGO' ? 'active' : ''}`}
              >
                NGO
              </button>
              <button 
                type="button" 
                onClick={() => handleRoleChange('Volunteer')}
                className={`role-btn volunteer ${formData.role === 'Volunteer' ? 'active' : ''}`}
              >
                Volunteer
              </button>
            </div>
          </div>

          <div className="flex gap-3 mt-1">
            <div className="flex-1 relative">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1.5 ml-1">State</label>
              <div className="relative">
                <select name="state" value={formData.state} onChange={handleChange} required className="input-field appearance-none py-3 text-sm font-medium focus:ring-donor-green/50 focus:border-donor-green/50">
                  <option value="">Select state</option>
                  {Object.keys(indiaLocations).map((state) => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-3.5 text-gray-500 pointer-events-none" size={16} />
              </div>
            </div>
            <div className="flex-1 relative">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1.5 ml-1">District</label>
              <div className="relative">
                <select name="district" value={formData.district} onChange={handleChange} required disabled={!formData.state} className="input-field appearance-none py-3 text-sm font-medium focus:ring-donor-green/50 focus:border-donor-green/50 disabled:opacity-50">
                  <option value="">District</option>
                  {districtOptions.map((district) => (
                    <option key={district} value={district}>{district}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-3.5 text-gray-500 pointer-events-none" size={16} />
              </div>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary mt-4 disabled:opacity-50">
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 text-center text-[12px] font-medium text-gray-400">
          Already have an account? <Link to="/login" className="text-white hover:text-ngo-purple transition-colors ml-1">Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
