import React from 'react';
import { LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Navbar = ({ username }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('foodloop_user');
    navigate('/login');
  };

  return (
    <nav className="w-full flex items-center justify-between p-6 px-10 absolute top-0 left-0 z-50">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-ngo-purple to-pink-500 flex items-center justify-center font-bold text-sm shadow-[0_0_15px_rgba(168,85,247,0.4)]">
          FL
        </div>
        <span className="font-extrabold text-xl tracking-tight text-white">Food Loop</span>
      </div>

      <div className="flex items-center gap-6">
        <span className="text-sm font-medium text-gray-300">Hello, <span className="text-white font-bold">{username}</span></span>
        <button 
          onClick={handleLogout}
          className="flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-white transition-colors"
        >
          <LogOut size={16} /> Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
