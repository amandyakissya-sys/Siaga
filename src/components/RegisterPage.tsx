import React, { useState } from 'react';
import { ArrowLeft, GraduationCap, Users, BookOpen, FileCheck, Eye, EyeOff } from 'lucide-react';
import { useData } from '../contexts/DataContext';

interface RegisterPageProps {
  onBack: () => void;
}

const RegisterPage: React.FC<RegisterPageProps> = ({ onBack }) => {
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    nim: '',
    jurusan: 'keperawatan' as const
  });
  const { addUserAccount } = useData();

  const roles = [
    { id: 'admin', name: 'Admin', icon: Users, color: 'bg-green-600' },
    { id: 'mahasiswa', name: 'Mahasiswa', icon: GraduationCap, color: 'bg-emerald-600' },
    { id: 'staf_perpustakaan', name: 'Staf Perpustakaan', icon: BookOpen, color: 'bg-teal-600' },
    { id: 'staf_adak', name: 'Staf Adak', icon: FileCheck, color: 'bg-lime-600' }
  ];

  const jurusanOptions = [
    { value: 'keperawatan', label: 'Keperawatan' },
    { value: 'kebidanan', label: 'Kebidanan' },
    { value: 'sanitasi', label: 'Sanitasi' },
    { value: 'tlm', label: 'TLM (Teknologi Laboratorium Medis)' },
    { value: 'gizi', label: 'Gizi' }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedRole) {
      alert('Mohon pilih role terlebih dahulu');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      alert('Password dan konfirmasi password tidak sama');
      return;
    }

    if (formData.password.length < 6) {
      alert('Password minimal 6 karakter');
      return;
    }

    if (selectedRole === 'mahasiswa' && !formData.nim) {
      alert('NIM wajib diisi untuk mahasiswa');
      return;
    }

    const userData = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role: selectedRole as 'admin' | 'mahasiswa' | 'staf_perpustakaan' | 'staf_adak',
      ...(selectedRole === 'mahasiswa' && {
        nim: formData.nim,
        jurusan: formData.jurusan
      })
    };

    addUserAccount(userData);
    alert('Akun berhasil dibuat! Silakan login dengan akun baru Anda.');
    onBack();
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <div className="flex items-center mb-6">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors mr-3"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Buat Akun Baru</h1>
            <p className="text-gray-600 text-sm">Daftar untuk menggunakan SIAGA</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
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
                    <div className={`w-6 h-6 ${role.color} rounded-lg flex items-center justify-center mx-auto mb-1`}>
                      <IconComponent className="w-3 h-3 text-white" />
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
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Masukkan nama lengkap"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Masukkan email"
                  required
                />
              </div>

              {selectedRole === 'mahasiswa' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      NIM
                    </label>
                    <input
                      type="text"
                      value={formData.nim}
                      onChange={(e) => handleInputChange('nim', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="Masukkan NIM"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Jurusan
                    </label>
                    <select
                      value={formData.jurusan}
                      onChange={(e) => handleInputChange('jurusan', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                      required
                    >
                      {jurusanOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Masukkan password (min. 6 karakter)"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Konfirmasi Password
                </label>
                <input
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Ulangi password"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors font-medium mt-6"
              >
                Buat Akun
              </button>
            </>
          )}
        </form>

        <div className="mt-6 p-4 bg-green-50 rounded-lg">
          <p className="text-xs text-green-700">
            <strong>Catatan:</strong> Pastikan email yang digunakan valid dan mudah diingat. 
            Password minimal 6 karakter untuk keamanan akun Anda.
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;