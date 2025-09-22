import React, { useState } from 'react';
import { Plus, Users, GraduationCap, Search, CheckCircle, Clock, UserPlus, Settings } from 'lucide-react';
import { useData } from '../../contexts/DataContext';

const AdminDashboard: React.FC = () => {
  const { students, addStudent, getCompletedStudents, addUserAccount, userAccounts } = useData();
  const [showAddForm, setShowAddForm] = useState(false);
  const [showStaffForm, setShowStaffForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    nim: '',
    email: '',
    jurusan: 'keperawatan' as const
  });
  const [staffFormData, setStaffFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'staf_perpustakaan' as 'staf_perpustakaan' | 'staf_adak'
  });

  const completedStudents = getCompletedStudents();

  const jurusanOptions = [
    { value: 'keperawatan', label: 'Keperawatan' },
    { value: 'kebidanan', label: 'Kebidanan' },
    { value: 'sanitasi', label: 'Sanitasi' },
    { value: 'tlm', label: 'TLM (Teknologi Laboratorium Medis)' },
    { value: 'gizi', label: 'Gizi' }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Create student data
    const studentData = {
      name: formData.name,
      nim: formData.nim,
      email: formData.email,
      jurusan: formData.jurusan
    };
    
    // Create user account for student
    const userAccount = {
      name: formData.name,
      email: formData.email,
      password: formData.nim, // Default password is NIM
      role: 'mahasiswa' as const,
      nim: formData.nim,
      jurusan: formData.jurusan
    };
    
    addStudent(studentData);
    addUserAccount(userAccount);
    
    setFormData({ name: '', nim: '', email: '', jurusan: 'keperawatan' });
    setShowAddForm(false);
    alert(`Akun mahasiswa berhasil dibuat!\nEmail: ${formData.email}\nPassword: ${formData.nim}`);
  };

  const handleStaffSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if email already exists
    const existingUser = userAccounts.find(user => user.email === staffFormData.email);
    if (existingUser) {
      alert('Email sudah digunakan. Gunakan email lain.');
      return;
    }
    
    addUserAccount(staffFormData);
    setStaffFormData({ name: '', email: '', password: '', role: 'staf_perpustakaan' });
    setShowStaffForm(false);
    alert(`Akun ${staffFormData.role === 'staf_perpustakaan' ? 'Staf Perpustakaan' : 'Staf Adak'} berhasil dibuat!`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Dashboard Admin</h2>
          <p className="text-gray-600">Kelola data mahasiswa yang akan yudisium</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowStaffForm(true)}
            className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition-colors flex items-center space-x-2"
          >
            <UserPlus className="w-4 h-4" />
            <span>Buat Akun Staf</span>
          </button>
          <button
            onClick={() => setShowAddForm(true)}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Mahasiswa</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-lg">
              <Users className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Mahasiswa</p>
              <p className="text-2xl font-bold text-gray-900">{students.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center">
            <div className="bg-emerald-100 p-3 rounded-lg">
              <CheckCircle className="w-6 h-6 text-emerald-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Bebas Pustaka</p>
              <p className="text-2xl font-bold text-gray-900">{completedStudents.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center">
            <div className="bg-yellow-100 p-3 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Dalam Proses</p>
              <p className="text-2xl font-bold text-gray-900">{students.length - completedStudents.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center">
            <div className="bg-teal-100 p-3 rounded-lg">
              <GraduationCap className="w-6 h-6 text-teal-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Siap Yudisium</p>
              <p className="text-2xl font-bold text-gray-900">{completedStudents.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Add Student Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Tambah Data Mahasiswa & Buat Akun</h3>
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-700">
                <strong>Catatan:</strong> Akun mahasiswa akan dibuat otomatis dengan password = NIM
              </p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  NIM
                </label>
                <input
                  type="text"
                  value={formData.nim}
                  onChange={(e) => setFormData(prev => ({ ...prev, nim: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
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
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Jurusan
                </label>
                <select
                  value={formData.jurusan}
                  onChange={(e) => setFormData(prev => ({ ...prev, jurusan: e.target.value as any }))}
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
              
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Staff Modal */}
      {showStaffForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Buat Akun Staf</h3>
            <form onSubmit={handleStaffSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Role Staf
                </label>
                <select
                  value={staffFormData.role}
                  onChange={(e) => setStaffFormData(prev => ({ ...prev, role: e.target.value as 'staf_perpustakaan' | 'staf_adak' }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                >
                  <option value="staf_perpustakaan">Staf Perpustakaan</option>
                  <option value="staf_adak">Staf Adak</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={staffFormData.name}
                  onChange={(e) => setStaffFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={staffFormData.email}
                  onChange={(e) => setStaffFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={staffFormData.password}
                  onChange={(e) => setStaffFormData(prev => ({ ...prev, password: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                  minLength={6}
                  placeholder="Minimal 6 karakter"
                />
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowStaffForm(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
                >
                  Buat Akun
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Students Status Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Bebas Pustaka Mahasiswa</h3>
          {students.length === 0 ? (
            <div className="text-center py-8">
              <GraduationCap className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Belum ada data mahasiswa. Klik "Tambah Mahasiswa" untuk menambah data.</p>
            </div>
          ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Nama</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">NIM</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Jurusan</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Status Bebas Pustaka</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Tanggal Ditambahkan</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Akun Login</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">{student.name}</td>
                    <td className="py-3 px-4">{student.nim}</td>
                    <td className="py-3 px-4 capitalize">{student.jurusan}</td>
                    <td className="py-3 px-4">
                      {student.bebasPustakaStatus === 'completed' ? (
                        <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium text-green-600 bg-green-100">
                          <CheckCircle className="w-4 h-4" />
                          <span>Selesai</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium text-yellow-600 bg-yellow-100">
                          <Clock className="w-4 h-4" />
                          <span>Dalam Proses</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">{student.createdAt.toLocaleDateString('id-ID')}</td>
                    <td className="py-3 px-4">
                      <div className="text-xs">
                        <p className="text-gray-600">Email: {student.email}</p>
                        <p className="text-gray-600">Pass: {student.nim}</p>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </div>
      </div>

      {/* Staff Accounts Management */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Manajemen Akun Staf</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Nama</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Email</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Role</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Tanggal Dibuat</th>
                </tr>
              </thead>
              <tbody>
                {userAccounts.filter(user => user.role !== 'mahasiswa' && user.role !== 'admin').map((staff) => (
                  <tr key={staff.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">{staff.name}</td>
                    <td className="py-3 px-4">{staff.email}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                        staff.role === 'staf_perpustakaan' 
                          ? 'text-teal-600 bg-teal-100' 
                          : 'text-lime-600 bg-lime-100'
                      }`}>
                        {staff.role === 'staf_perpustakaan' ? 'Staf Perpustakaan' : 'Staf Adak'}
                      </span>
                    </td>
                    <td className="py-3 px-4">{staff.createdAt.toLocaleDateString('id-ID')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;