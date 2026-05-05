import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { Search, ChevronDown, CheckCircle2, Truck } from 'lucide-react';
import { indiaLocations } from '../utils/indiaLocations';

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

const NGODashboard = () => {
  const [user, setUser] = useState({ username: 'NGO' });
  const [searchState, setSearchState] = useState('');
  const [searchDistrict, setSearchDistrict] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [message, setMessage] = useState('');

  // Dynamically derive district options array
  const districtOptions = searchState && indiaLocations[searchState] ? indiaLocations[searchState] : [];

  useEffect(() => {
    const storedUser = localStorage.getItem('foodloop_user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      fetchMyRequests(parsedUser.id);
    }
  }, []);

  const handleStateChange = (e) => {
    setSearchState(e.target.value);
    setSearchDistrict(''); // Reset district when state changes
  };

  const handleSearch = async () => {
    setLoadingSearch(true);
    try {
      const query = new URLSearchParams();
      if (searchState) query.append('state', searchState);
      if (searchDistrict) query.append('district', searchDistrict);

      const res = await fetch(`http://localhost:5000/api/food?${query.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setSearchResults(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingSearch(false);
    }
  };

  const fetchMyRequests = async (ngoId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/food/ngo/${ngoId}/requests`);
      if (res.ok) {
        const data = await res.json();
        setMyRequests(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRequestFood = async (foodId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/food/request/${foodId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ngoId: user.id })
      });

      if (res.ok) {
        setMessage('Food requested successfully!');
        // Refresh both lists
        handleSearch();
        fetchMyRequests(user.id);
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="w-full min-h-screen bg-background text-white pt-24 px-10 flex flex-col items-center">
      <Navbar username={user.username} />
      
      {/* Toast Notification */}
      {message ? (
        <div className="absolute top-6 flex items-center gap-2 bg-ngo-purple/10 border border-ngo-purple/30 text-ngo-purple px-4 py-2 rounded-full text-xs font-bold shadow-[0_0_15px_rgba(168,85,247,0.1)] z-50">
          <CheckCircle2 size={14} /> {message}
        </div>
      ) : (
        <div className="absolute top-6 flex items-center gap-2 bg-donor-green/10 border border-donor-green/30 text-donor-green px-4 py-2 rounded-full text-xs font-bold z-50">
          <CheckCircle2 size={14} /> Welcome back, {user.username}!
        </div>
      )}

      <div className="w-full max-w-5xl z-10">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6 bg-card-bg border border-white/5 rounded-2xl p-6 shadow-xl">
          <div className="w-12 h-12 rounded-xl bg-ngo-purple/10 flex items-center justify-center text-ngo-purple shadow-[0_0_15px_rgba(168,85,247,0.2)]">
            <Search size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">NGO Dashboard</h1>
            <p className="text-sm text-gray-400">Find and request food donations</p>
          </div>
        </div>

        {/* Top search */}
        <div className="bg-card-bg border-t border-t-ngo-purple/40 border border-white/5 rounded-2xl p-6 shadow-[0_0_30px_rgba(168,85,247,0.1)] mb-6">
          <h2 className="font-bold text-lg mb-4 text-white">Search Available Food</h2>
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2 ml-1">State</label>
              <div className="relative">
                <select 
                  value={searchState} 
                  onChange={handleStateChange} 
                  className="w-full bg-black/50 border border-ngo-purple/30 rounded-xl px-4 py-3.5 text-sm font-medium focus:outline-none focus:border-ngo-purple appearance-none text-gray-300"
                >
                  <option value="">All states</option>
                  {Object.keys(indiaLocations).map(state => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-4 top-4 text-gray-500 pointer-events-none" size={16} />
              </div>
            </div>
            
            <div className="flex-1">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2 ml-1">District</label>
              <div className="relative">
                <select 
                  value={searchDistrict} 
                  onChange={(e) => setSearchDistrict(e.target.value)} 
                  disabled={!searchState}
                  className="w-full bg-black/50 border border-ngo-purple/30 rounded-xl px-4 py-3.5 text-sm font-medium focus:outline-none focus:border-ngo-purple appearance-none text-gray-300 disabled:opacity-50"
                >
                  <option value="">Select District</option>
                  {districtOptions.map(district => (
                    <option key={district} value={district}>{district}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-4 top-4 text-gray-500 pointer-events-none" size={16} />
              </div>
            </div>

            <button onClick={handleSearch} disabled={loadingSearch} className="flex-1 py-3.5 rounded-xl font-bold text-white shadow-[0_0_15px_rgba(168,85,247,0.4)] disabled:opacity-50" style={{ background: 'linear-gradient(90deg, #a855f7, #ec4899)' }}>
              {loadingSearch ? 'Searching...' : 'Find Food'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start mb-10">
          {/* Left Col: Search Results */}
          
          <div className="bg-card-bg border border-white/5 rounded-2xl p-6 shadow-xl relative min-h-[16rem]">
            <div className="absolute top-6 left-6 flex items-center gap-2 mb-4">
               <span className="w-1.5 h-1.5 rounded-full bg-ngo-purple shadow-[0_0_5px_#a855f7]"></span>
               <h2 className="text-[14px] font-bold text-gray-300">Available Results</h2>
            </div>

            <div className="mt-8 flex flex-col gap-4">
              {searchResults.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center mt-10">
                  <Search size={40} className="text-white/10 mb-4" />
                  <p className="text-sm font-medium text-gray-400">No food found in this area.</p>
                  <p className="text-sm text-gray-600 mt-1">Try expanding your search.</p>
                </div>
              ) : (
                searchResults.map(item => (
                  <div key={item._id} className="bg-ngo-purple/5 border border-ngo-purple/20 shadow-[0_0_15px_rgba(168,85,247,0.05)] rounded-xl p-4 flex flex-col gap-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-base text-white">{item.description}</h3>
                        <p className="text-[11px] text-gray-400 mt-1">Provider: {item.donorId?.username || 'Unknown Donor'} • Qty: {item.quantity}</p>
                      </div>
                      <span className="text-[9px] font-bold tracking-widest px-2 py-1 bg-ngo-purple/20 text-ngo-purple rounded-md">AVAILABLE</span>
                    </div>
                    <div className="flex gap-2 items-center bg-black/40 rounded-lg p-2 px-3 border border-white/5">
                       <span className="text-[10px] text-gray-400 w-full">Expires: {new Date(item.expiryDate).toLocaleDateString()}</span>
                       <button onClick={() => handleRequestFood(item._id)} className="shrink-0 px-4 py-1.5 text-[11px] font-bold bg-ngo-purple text-white rounded-lg shadow-[0_0_10px_rgba(168,85,247,0.4)] hover:bg-fuchsia-500 transition-colors">
                         Request Pickup
                       </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right Col */}
          <div className="flex flex-col gap-6">
            
            {/* Your Requests */}
            <div className="bg-card-bg border border-white/5 rounded-2xl p-6 shadow-xl max-h-[800px] flex flex-col overflow-hidden">
              <h2 className="text-[14px] font-bold text-gray-300 mb-4">Your Secured Requests</h2>
              
              <div className="flex flex-col gap-3 overflow-y-auto custom-scrollbar pr-2">
                {myRequests.length === 0 ? (
                  <p className="text-xs text-gray-500 italic">You have no active requests yet.</p>
                ) : (
                  myRequests.map(item => (
                    <div key={item._id} className="bg-donor-green/5 border border-donor-green/30 rounded-xl p-4 flex flex-col gap-2">
                      <div className="flex justify-between items-center">
                        <div>
                          <h3 className="font-bold text-sm text-white">{item.description}</h3>
                          <p className="text-[10px] text-gray-500 mt-1">Donor: {item.donorId?.username}</p>
                        </div>
                        <span className="text-[9px] font-bold tracking-widest px-2 py-1 bg-donor-green/20 text-donor-green rounded-md uppercase">{item.status}</span>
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

export default NGODashboard;
