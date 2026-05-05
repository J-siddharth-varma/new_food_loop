import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { Truck, CheckCircle2, Map, HandPlatter, Search, ChevronDown } from 'lucide-react';
import { indiaLocations } from '../utils/indiaLocations';

const VolunteerDashboard = () => {
  const [user, setUser] = useState({ username: 'Volunteer', state: '', district: '' });
  const [isOnline, setIsOnline] = useState(true);
  const [availableTasks, setAvailableTasks] = useState([]);
  const [myDeliveries, setMyDeliveries] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Search Location states
  const [searchState, setSearchState] = useState('');
  const [searchDistrict, setSearchDistrict] = useState('');
  const districtOptions = searchState && indiaLocations[searchState] ? indiaLocations[searchState] : [];

  useEffect(() => {
    const storedUser = localStorage.getItem('foodloop_user');
    if (storedUser) {
      const parsed = JSON.parse(storedUser);
      setUser(parsed);
      setSearchState(parsed.state || '');
      setSearchDistrict(parsed.district || '');
      fetchAssignments(parsed.id);
      fetchAvailableTasks(parsed.state, parsed.district);
    }
  }, []);

  const fetchAssignments = async (volunteerId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/delivery/volunteer/${volunteerId}`);
      if (res.ok) {
        const data = await res.json();
        setMyDeliveries(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAvailableTasks = async (state, district) => {
    try {
      const query = new URLSearchParams();
      if (state) query.append('state', state);
      if (district) query.append('district', district);
      
      const res = await fetch(`http://localhost:5000/api/food/requested?${query.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setAvailableTasks(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSearch = () => {
    fetchAvailableTasks(searchState, searchDistrict);
  };

  const handleAcceptTask = async (foodListingId) => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/delivery/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ foodListingId, volunteerId: user.id })
      });
      if (res.ok) {
        setMessage('Task Accepted!');
        setTimeout(() => setMessage(''), 3000);
        fetchAssignments(user.id);
        fetchAvailableTasks(searchState, searchDistrict);
      }
    } catch (error) {
      console.error(error);
      setMessage('Error accepting task');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (deliveryId, status) => {
    try {
      const res = await fetch(`http://localhost:5000/api/delivery/${deliveryId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        fetchAssignments(user.id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="w-full min-h-screen bg-background text-white pt-24 px-10 flex flex-col items-center">
      <Navbar username={user.username} />
      
      {/* Toast */}
      {message ? (
        <div className="absolute top-6 flex items-center gap-2 bg-donor-green/10 border border-donor-green/30 text-donor-green px-4 py-2 rounded-full text-xs font-bold shadow-[0_0_15px_rgba(16,185,129,0.1)] z-50">
          <CheckCircle2 size={14} /> {message}
        </div>
      ) : (
        <div className="absolute top-6 flex items-center gap-2 bg-volunteer-orange/10 border border-volunteer-orange/30 text-volunteer-orange px-4 py-2 rounded-full text-xs font-bold shadow-[0_0_15px_rgba(249,115,22,0.1)] z-50">
          <CheckCircle2 size={14} /> Welcome back, {user.username}!
        </div>
      )}

      <div className="w-full max-w-5xl z-10 mb-10">
        <div className="flex items-center gap-4 mb-8 bg-card-bg border border-white/5 rounded-2xl p-6 shadow-xl">
          <div className="w-12 h-12 rounded-xl bg-volunteer-orange/10 flex items-center justify-center text-volunteer-orange shadow-[0_0_15px_rgba(249,115,22,0.2)]">
            <Truck size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Volunteer Dashboard</h1>
            <p className="text-sm text-gray-400">Manage your pickup and delivery assignments in {user.district}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {/* Left Col: Online Status */}
          <div className="col-span-1 bg-card-bg border border-white/5 border-t-volunteer-orange/30 rounded-[2rem] p-8 shadow-[0_0_20px_rgba(249,115,22,0.05)] flex flex-col items-center justify-center text-center relative overflow-hidden h-64">
             {isOnline ? (
               <div className="flex flex-col flex-1 items-center justify-center w-full">
                 <div className="w-16 h-16 rounded-full border-2 border-donor-green/30 flex items-center justify-center relative mb-6">
                   <div className="absolute inset-0 rounded-full border border-donor-green/50 animate-ping"></div>
                   <div className="w-3 h-3 bg-donor-green rounded-full shadow-[0_0_15px_rgba(16,185,129,0.8)]"></div>
                 </div>
                 <h2 className="text-xl font-bold mb-1">You are Online</h2>
                 <p className="text-xs text-gray-400 mb-6">Ready to receive tasks</p>
                 <button 
                  onClick={() => setIsOnline(false)}
                  className="w-full py-2.5 rounded-xl font-bold text-white bg-red-600/90 border border-red-500 hover:bg-red-500 transition-colors shadow-[0_0_15px_rgba(220,38,38,0.3)]">
                   Go Offline
                 </button>
               </div>
             ) : (
                <div className="flex flex-col flex-1 items-center justify-center w-full">
                  <div className="w-16 h-16 rounded-full border-2 border-white/10 flex items-center justify-center mb-6">
                   <div className="w-3 h-3 bg-gray-600 rounded-full"></div>
                 </div>
                 <h2 className="text-xl font-bold mb-1 text-gray-300">Offline</h2>
                 <p className="text-xs text-gray-500 mb-6">You won't receive tasks</p>
                 <button 
                  onClick={() => setIsOnline(true)}
                  className="w-full py-2.5 rounded-xl font-bold text-black border border-donor-green bg-donor-green hover:bg-emerald-400 transition-colors shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                   Go Online
                 </button>
                </div>
             )}
          </div>

          {/* Right Col */}
          <div className="col-span-2 flex flex-col gap-6">
            
            {/* Search Location Card */}
            {isOnline && (
              <div className="bg-card-bg border border-blue-500/20 rounded-2xl p-5 shadow-[0_0_15px_rgba(59,130,246,0.1)] flex flex-col gap-4">
                 <h2 className="font-bold text-sm text-gray-300 flex items-center gap-2"><Search size={16} className="text-blue-500" /> Search Pickups By Location</h2>
                 <div className="flex gap-4 items-end">
                   <div className="flex-1">
                     <div className="relative">
                       <select 
                         value={searchState} 
                         onChange={(e) => { setSearchState(e.target.value); setSearchDistrict(''); }} 
                         className="w-full bg-black/50 border border-blue-500/30 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-blue-500 appearance-none text-gray-300"
                       >
                         <option value="">All states</option>
                         {Object.keys(indiaLocations).map(state => (
                           <option key={state} value={state}>{state}</option>
                         ))}
                       </select>
                       <ChevronDown className="absolute right-4 top-3 text-gray-500 pointer-events-none" size={14} />
                     </div>
                   </div>
                   <div className="flex-1">
                     <div className="relative">
                       <select 
                         value={searchDistrict} 
                         onChange={(e) => setSearchDistrict(e.target.value)} 
                         disabled={!searchState}
                         className="w-full bg-black/50 border border-blue-500/30 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-blue-500 appearance-none text-gray-300 disabled:opacity-50"
                       >
                         <option value="">Select District</option>
                         {districtOptions.map(district => (
                           <option key={district} value={district}>{district}</option>
                         ))}
                       </select>
                       <ChevronDown className="absolute right-4 top-3 text-gray-500 pointer-events-none" size={14} />
                     </div>
                   </div>
                   <button onClick={handleSearch} className="px-6 py-2.5 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-500 transition-colors shadow-[0_0_10px_rgba(59,130,246,0.4)]">
                     Find Tasks
                   </button>
                 </div>
              </div>
            )}

            {/* Available Tasks Map */}
            {isOnline && (
              <div className="bg-transparent border-none p-0 relative">
                <div className="relative mb-4 mt-2">
                   <span className="absolute top-1.5 -left-4 w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                   <h2 className="text-[14px] font-bold text-gray-300">Available Requested Pickups</h2>
                </div>
                
                <div className="bg-card-bg border border-blue-500/20 rounded-2xl p-5 shadow-[0_0_15px_rgba(59,130,246,0.1)] flex flex-col gap-4 max-h-[300px] overflow-y-auto custom-scrollbar">
                  {availableTasks.length === 0 ? (
                    <p className="text-xs text-gray-400 text-center py-4">No requested food pickups in your area currently.</p>
                  ) : (
                    availableTasks.map(task => (
                      <div key={task._id} className="flex flex-col gap-3 p-4 bg-black/40 rounded-xl border border-white/5">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-bold text-base text-white">{task.description}</h3>
                            <p className="text-[11px] text-gray-400 mt-1">Pick up from: {task.donorId?.username} • Deliver to: {task.requestedBy?.username}</p>
                          </div>
                          <button 
                            disabled={loading}
                            onClick={() => handleAcceptTask(task._id)}
                            className="text-[11px] font-bold px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors shadow-[0_0_10px_rgba(59,130,246,0.5)]">
                            Accept Task
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Current Assignments */}
            <div className="bg-transparent border-none p-0 relative">
              <div className="relative mb-4 mt-2">
                 <span className="absolute top-1.5 -left-4 w-1.5 h-1.5 rounded-full bg-volunteer-orange"></span>
                 <h2 className="text-[14px] font-bold text-gray-300">Current Assignments</h2>
              </div>
              
              <div className="bg-card-bg border border-volunteer-orange/20 rounded-2xl p-5 shadow-[0_0_15px_rgba(249,115,22,0.1)] flex flex-col gap-4 max-h-[400px] overflow-y-auto custom-scrollbar">
                {myDeliveries.length === 0 ? (
                   <p className="text-xs text-gray-400 text-center py-4">You have no active assignments.</p>
                ) : (
                  myDeliveries.map(del => (
                    <div key={del._id} className="flex flex-col gap-4 p-4 border border-volunteer-orange/30 rounded-xl bg-volunteer-orange/5">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-bold text-lg text-white">Delivery ID: {del._id.slice(-6).toUpperCase()}</h3>
                          <p className="text-xs text-gray-400 mt-1">From: {del.donorId?.username} → To: {del.ngoId?.username}</p>
                        </div>
                        <span className="text-[10px] font-bold px-3 py-1 bg-volunteer-orange text-white rounded-md tracking-widest uppercase">
                          {del.status.replace('_', ' ')}
                        </span>
                      </div>
                      
                      <div className="flex gap-3 mt-2">
                        {del.status === 'Pending_Pickup' && (
                          <button 
                            onClick={() => handleUpdateStatus(del._id, 'Picked_Up')}
                            className="flex-1 py-2 text-[12px] font-bold bg-white/10 text-white hover:bg-white/20 rounded-xl transition-colors">
                            Mark as Picked Up
                          </button>
                        )}
                        {del.status === 'Picked_Up' && (
                          <button 
                            onClick={() => handleUpdateStatus(del._id, 'In_Transit')}
                            className="flex-1 py-2 text-[12px] font-bold bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 rounded-xl transition-colors border border-blue-500/30">
                            Mark In Transit
                          </button>
                        )}
                        {del.status === 'In_Transit' && (
                          <button 
                            onClick={() => handleUpdateStatus(del._id, 'Completed')}
                            className="flex-1 py-2 text-[12px] font-bold bg-volunteer-orange text-white rounded-xl shadow-[0_0_15px_rgba(249,115,22,0.3)] hover:bg-orange-400 transition-colors">
                            Complete Delivery
                          </button>
                        )}
                        {del.status === 'Completed' && (
                          <div className="flex-1 py-2 text-[12px] font-bold text-donor-green text-center border border-donor-green/30 rounded-xl bg-donor-green/10">
                            Successfully Delivered
                          </div>
                        )}
                      </div>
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

export default VolunteerDashboard;
