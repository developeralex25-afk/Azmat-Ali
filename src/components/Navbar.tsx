import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, LogOut, User, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { auth } from '../firebase';

const Navbar: React.FC = () => {
  const { user, profile, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/login');
  };

  return (
    <nav className="bg-indigo-900 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center space-x-2">
            <GraduationCap className="h-8 w-8 text-indigo-300" />
            <span className="font-bold text-xl tracking-tight">UniCert Portal</span>
          </Link>

          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <Link to="/dashboard" className="hover:text-indigo-200 transition-colors">Dashboard</Link>
                {isAdmin && (
                  <Link to="/admin/applications" className="hover:text-indigo-200 transition-colors">Admin Panel</Link>
                )}
                <div className="flex items-center space-x-3 ml-4 pl-4 border-l border-indigo-700">
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-medium">{profile?.name || user.email}</p>
                    <p className="text-xs text-indigo-300 capitalize">{profile?.role || 'User'}</p>
                  </div>
                  <button onClick={handleLogout} className="p-2 hover:bg-indigo-800 rounded-full transition-colors">
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="space-x-4">
                <Link to="/login" className="hover:text-indigo-200 transition-colors">Login</Link>
                <Link to="/register" className="bg-white text-indigo-900 px-4 py-2 rounded-lg font-medium hover:bg-indigo-50 transition-colors">Register</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
