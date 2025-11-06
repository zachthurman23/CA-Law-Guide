import React from 'react';
import { ShieldCheckIcon } from './IconComponents';
import { useAuth } from '../context/AuthContext';

const Header: React.FC = () => {
  const { currentUser, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Failed to log out", error);
    }
  };

  return (
    <header className="bg-gray-800 shadow-lg sticky top-0 z-10">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center">
          <ShieldCheckIcon className="h-8 w-8 text-blue-400 mr-3" />
          <h1 className="text-xl md:text-2xl font-bold text-gray-100 tracking-wider">
            CA Law Field Guide
          </h1>
        </div>
        {currentUser && (
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-400 hidden sm:block">{currentUser.email}</span>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white font-semibold py-1 px-3 rounded-lg text-sm transition-colors"
            >
              Sign Out
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;