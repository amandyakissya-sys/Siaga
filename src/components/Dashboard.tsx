import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import AdminDashboard from './dashboards/AdminDashboard';
import MahasiswaDashboard from './dashboards/MahasiswaDashboard';
import StafPerpustakaanDashboard from './dashboards/StafPerpustakaanDashboard';
import StafAdakDashboard from './dashboards/StafAdakDashboard';
import Header from './Header';

const Dashboard: React.FC = () => {
  const { user } = useAuth();

  const renderDashboard = () => {
    switch (user?.role) {
      case 'admin':
        return <AdminDashboard />;
      case 'mahasiswa':
        return <MahasiswaDashboard />;
      case 'staf_perpustakaan':
        return <StafPerpustakaanDashboard />;
      case 'staf_adak':
        return <StafAdakDashboard />;
      default:
        return <div>Role tidak ditemukan</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderDashboard()}
      </main>
    </div>
  );
};

export default Dashboard;