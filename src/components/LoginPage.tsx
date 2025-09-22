import React, { useState } from 'react';
import { GraduationCap, Users, BookOpen, FileCheck, UserPlus, FolderOpen } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import RegisterPage from './RegisterPage';

const LoginPage: React.FC = () => {
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [showRegister, setShowRegister] = useState(false);
  const { login } = useAuth();
  const { authenticateUser } = useData();

  const roles = [
    { id: 'admin', name: 'Admin', icon: Users, color: 'bg-green-600' },
    { id: 'mahasiswa', name: 'Mahasiswa', icon: GraduationCap, color: 'bg-emerald-600' },
    { id: 'staf_perpustakaan', name: 'Staf Perpustakaan', icon: BookOpen, color: 'bg-teal-600' },
    { id: 'staf_adak', name: 'Staf Adak', icon: FileCheck, color: 'bg-lime-600' }
  ];

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!credentials.email || !credentials.password) {
      alert('Mohon isi email dan password');
      return;
    }

    const user = authenticateUser(credentials.email, credentials.password);
    if (user) {
      const userData = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        nim: user.nim,
        jurusan: user.jurusan
      };
      login(userData);
    } else {
      alert('Email atau password salah');
    }
  };

  if (showRegister) {
    return <RegisterPage onBack={() => setShowRegister(false)} />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
            <FolderOpen className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">SIAGA</h1>
          <p className="text-gray-600 mt-2">Sistem Informasi Arsip dengan Auto-Checking</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Pilih Role
            </label>
            <div className="grid grid-cols-2 gap-3">
              {roles.map((role) => {
                const IconComponent = role.icon;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedRole(role.id)}
                    className={`p-3 rounded-xl border-2 transition-all ${
                      selectedRole === role.id
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className={`w-8 h-8 ${role.color} rounded-lg flex items-center justify-center mx-auto mb-2`}>
                      <IconComponent className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-xs font-medium text-gray-700">{role.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedRole && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={credentials.email}
                  onChange={(e) => setCredentials(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Masukkan email"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={credentials.password}
                  onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Masukkan password"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors font-medium"
              >
                Login
              </button>
            </>
          )}
        </form>

        <div className="mt-6 text-center">
          {selectedRole === 'mahasiswa' && (
            <p className="text-sm text-gray-600">
              Akun mahasiswa dibuat otomatis oleh admin saat input data mahasiswa
            </p>
          )}
          {(selectedRole === 'staf_perpustakaan' || selectedRole === 'staf_adak') && (
            <p className="text-sm text-gray-600">
              Akun staf dibuat oleh admin. Hubungi admin untuk mendapatkan akun.
            </p>
          )}
        </div>

        <div className="mt-8 p-4 bg-green-50 rounded-lg">
          <p className="text-xs text-green-700 font-medium mb-2">Akun Default:</p>
          <p className="text-xs text-green-600">
            Admin: admin@poltekkes.ac.id / admin123<br/>
            Staf Perpustakaan: library@poltekkes.ac.id / library123<br/>
            Staf Adak: adak@poltekkes.ac.id / adak123
          </p>
          <p className="text-xs text-green-600 mt-2">
            <strong>Catatan:</strong> Data mahasiswa sudah dikosongkan. Silakan daftar akun mahasiswa baru atau admin dapat menambahkan data mahasiswa.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;