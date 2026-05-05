import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { Package, Calendar, Trash2, CheckCircle2, Truck } from 'lucide-react';

const DeliveryTracker = ({ foodListingId }) => {
  const [delivery, setDelivery] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:5000/api/delivery/listing/${foodListingId}`)
      .then(res => {
        if(res.ok) return res.json();
        throw new Error('Delivery not found');
      })
      .then(data => setDelivery(data))
      .catch(err => console.log('Tracker:', err.message));
  }, [foodListingId]);

  if (!delivery) return null;

  return (
    <div className="mt-3 p-3 bg-black/40 rounded-lg border border-white/10 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Truck size={14} className="text-blue-400" />
        <span className="text-[10px] text-gray-400">
          Volunteer: <span className="font-bold text-gray-200">{delivery.volunteerId?.username || 'Unknown'}</span>
        </span>
      </div>
      <span className="text-[9px] font-bold px-2 py-1 bg-blue-500/20 text-blue-400 rounded uppercase tracking-wider">
        {delivery.status.replace('_', ' ')}
      </span>
    </div>
  );
};

const DonorDashboard = () => {
  const [user, setUser] = useState({ username: 'Donor' });
  const [formData, setFormData] = useState({ description: '', quantity: '', expiryDate: '' });
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const storedUser = localStorage.getItem('foodloop_user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      fetchListings(parsedUser.id);
    }
  }, []);

  const fetchListings = async (donorId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/food/donor/${donorId}`);
      if (res.ok) {
        const data = await res.json();
        setListings(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePostListing = async () => {
    if (!formData.description || !formData.quantity || !formData.expiryDate) {
      setMessage('Please fill all fields');
      return;
    }

    setLoading(true);
    setMessage('');
    
    try {
      const payload = {
        ...formData,
        donorId: user.id,
        state: user.state,
        district: user.district
      };

      const res = await fetch('http://localhost:5000/api/food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setMessage('Food listing posted uniquely to your district!');
        setFormData({ description: '', quantity: '', expiryDate: '' });
        fetchListings(user.id);
      } else {
        setMessage('Failed to post');
      }
    } catch (error) {
      setMessage('Server error');
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  return (
    <div className="w-full min-h-screen bg-background text-white pt-24 px-10 flex flex-col items-center">
      <Navbar username={user.username} />
      
      {/* Central Success Toast */}
      {message ? (
        <div className="absolute top-6 flex items-center gap-2 bg-donor-green/10 border border-donor-green/30 text-donor-green px-4 py-2 rounded-full text-xs font-bold shadow-[0_0_15px_rgba(16,185,129,0.1)] z-50">
          <CheckCircle2 size={14} /> {message}
        </div>
      ) : (
        <div className="absolute top-6 flex items-center gap-2 bg-donor-green/10 border border-donor-green/30 text-donor-green px-4 py-2 rounded-full text-xs font-bold shadow-[0_0_15px_rgba(16,185,129,0.1)] z-50">
          <CheckCircle2 size={14} /> Welcome back, {user.username}!
        </div>
      )}

      <div className="w-full max-w-5xl z-10">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8 bg-card-bg border border-white/5 rounded-2xl p-6 shadow-xl">
          <div className="w-12 h-12 rounded-xl bg-donor-green/10 flex items-center justify-center text-donor-green shadow-[0_0_15px_rgba(16,185,129,0.2)]">
            <Package size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Donor Dashboard</h1>
            <p className="text-sm text-gray-400">Manage your food donations</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {/* Left Col: Create Listing */}
          <div className="bg-card-bg border-l-2 border-l-donor-green border-y border-r border-white/5 rounded-2xl p-6 shadow-2xl flex flex-col gap-5">
            <h2 className="font-bold text-lg">Create Listing</h2>
            
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2 ml-1">Description</label>
              <input 
                type="text" 
                value={formData.description} 
                onChange={(e) => setFormData({...formData, description: e.target.value})} 
                placeholder="What are you donating? (e.g. Rice and Curry)" 
                className="w-full bg-black/50 border border-donor-green/20 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-donor-green focus:ring-1 focus:ring-donor-green transition-all" 
              />
            </div>
            
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2 ml-1">Quantity</label>
              <input 
                type="text" 
                value={formData.quantity} 
                onChange={(e) => setFormData({...formData, quantity: e.target.value})} 
                placeholder="How much? (e.g. 10 packets)" 
                className="w-full bg-black/50 border border-donor-green/20 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-donor-green focus:ring-1 focus:ring-donor-green transition-all" 
              />
            </div>

            <div className="relative">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2 ml-1">Expiry Date</label>
              <input 
                type="date" 
                value={formData.expiryDate} 
                onChange={(e) => setFormData({...formData, expiryDate: e.target.value})} 
                className="w-full bg-black/50 border border-donor-green/20 rounded-xl px-4 py-3 text-sm text-gray-300 focus:outline-none focus:border-donor-green focus:ring-1 focus:ring-donor-green transition-all" 
              />
              <Calendar className="absolute right-4 top-9 text-donor-green pointer-events-none" size={16} />
            </div>

            <button onClick={handlePostListing} disabled={loading} className="w-full rounded-xl py-3 mt-2 font-bold text-black bg-donor-green hover:bg-emerald-400 transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] disabled:opacity-50">
              {loading ? 'Posting...' : 'Post Food Listing'}
            </button>
          </div>

          {/* Right Col */}
          <div className="flex flex-col gap-6">
            
            {/* Active Listings */}
            <div className="bg-card-bg border border-white/5 rounded-2xl p-6 shadow-xl h-full flex flex-col max-h-[800px]">
              <div className="relative mb-4 shrink-0">
                 <span className="absolute top-1.5 -left-4 w-1.5 h-1.5 rounded-full bg-donor-green"></span>
                 <h2 className="text-[14px] font-bold text-gray-300">Your Active Listings</h2>
              </div>
              
              <div className="flex flex-col gap-3 overflow-y-auto pr-2 custom-scrollbar">
                
                {listings.length === 0 ? (
                  <p className="text-xs text-gray-500 italic mt-4">You have zero active food listings.</p>
                ) : (
                  listings.map(item => (
                    <div key={item._id} className={`border rounded-xl p-4 flex flex-col gap-4 ${(item.status === 'Requested' || item.status === 'Assigned') ? 'bg-donor-green/5 border-donor-green/30' : 'bg-black/40 border-white/5'}`}>
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-bold text-base">{item.description}</h3>
                          <p className="text-[11px] text-gray-500 mt-1">Qty: {item.quantity} • Expires: {new Date(item.expiryDate).toLocaleDateString()}</p>
                        </div>
                        <span className={`text-[10px] font-bold px-2.5 py-1 ${item.status === 'Requested' ? 'bg-orange-500/20 text-orange-500' : 'bg-donor-green/20 text-donor-green'} rounded-md uppercase`}>
                          {item.status}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        {item.status === 'Requested' && (
                           <p className="text-[11px] font-medium text-donor-green w-full text-center">An NGO has requested this item for pickup! Awaiting Volunteer.</p>
                        )}
                        {item.status === 'Available' && (
                          <button className="flex-1 border border-red-500/20 text-red-500 text-xs font-bold rounded-lg py-2 hover:bg-red-500/10 transition-colors">Withdraw</button>
                        )}
                      </div>
                      
                      {/* Volunteer Tracker integration */}
                      {(item.status === 'Assigned' || item.status === 'Delivered') && (
                        <DeliveryTracker foodListingId={item._id} />
                      )}
                      
                    </div>
                  ))
                )}
                
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default DonorDashboard;
