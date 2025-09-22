import React from 'react';
import { LogOut, FolderOpen, Bell } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Header: React.FC = () => {
  const { user, logout } = useAuth();

  const getRoleName = (role: string) => {
    const roleNames = {
      admin: 'Administrator',
      mahasiswa: 'Mahasiswa',
      staf_perpustakaan: 'Staf Perpustakaan',
      staf_adak: 'Staf Adak'
    };
    return roleNames[role as keyof typeof roleNames] || role;
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <div className="flex items-center">
              <FolderOpen className="w-8 h-8 text-green-600" />
              <div className="ml-3">
                <h1 className="text-xl font-bold text-gray-900">SIAGA</h1>
                <p className="text-xs text-gray-500">Sistem Informasi Arsip</p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            
            <div className="flex items-center space-x-3">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                <p className="text-xs text-gray-500">{getRoleName(user?.role || '')}</p>
              </div>
              
              <button
                onClick={logout}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;