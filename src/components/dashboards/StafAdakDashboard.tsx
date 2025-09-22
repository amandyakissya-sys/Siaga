import React from 'react';
import { Users, CheckCircle, Clock, GraduationCap, Download } from 'lucide-react';
import { useData } from '../../contexts/DataContext';

const StafAdakDashboard: React.FC = () => {
  const { getCompletedStudents, students, documents, userAccounts } = useData();

  const completedStudents = getCompletedStudents();
  const eligibleStudents = documents.filter(doc => 
    doc.status === 'completed' && doc.libraryCleared
  ).map(doc => students.find(s => s.id === doc.studentId)).filter(Boolean);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard Staf Adak</h2>
        <p className="text-gray-600">Monitor mahasiswa yang sudah lolos pemberkasan repository</p>
      </div>

      {/* Stats */}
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
              <p className="text-sm text-gray-600">Lolos Repository</p>
              <p className="text-2xl font-bold text-gray-900">{eligibleStudents.length}</p>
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
              <p className="text-2xl font-bold text-gray-900">
                {students.length - eligibleStudents.length}
              </p>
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
              <p className="text-2xl font-bold text-gray-900">{eligibleStudents.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Eligible Students List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Daftar Mahasiswa Lolos Pemberkasan Repository
            </h3>
            <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2">
              <Download className="w-4 h-4" />
              <span>Export Data</span>
            </button>
          </div>
          
          {eligibleStudents.length === 0 ? (
            <div className="text-center py-8">
              <GraduationCap className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Belum ada mahasiswa yang lolos pemberkasan</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-900">No</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Nama</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">NIM</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Jurusan</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Tanggal Selesai</th>
                  </tr>
                </thead>
                <tbody>
                  {eligibleStudents.map((student, index) => {
                    if (!student) return null;
                    const document = documents.find(doc => doc.studentId === student.id);
                    return (
                      <tr key={student.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4">{index + 1}</td>
                        <td className="py-3 px-4">{student.name}</td>
                        <td className="py-3 px-4">{student.nim}</td>
                        <td className="py-3 px-4 capitalize">{student.jurusan}</td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium text-green-600 bg-green-100">
                            <CheckCircle className="w-4 h-4" />
                            <span>Siap Yudisium</span>
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {document?.verifiedAt?.toLocaleDateString('id-ID') || '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Summary by Department */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Ringkasan per Jurusan</h3>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {['keperawatan', 'kebidanan', 'sanitasi', 'tlm', 'gizi'].map(jurusan => {
              const totalByJurusan = students.filter(s => s.jurusan === jurusan).length;
              const completedByJurusan = eligibleStudents.filter(s => s?.jurusan === jurusan).length;
              
              return (
                <div key={jurusan} className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 capitalize mb-2">{jurusan}</h4>
                  <div className="space-y-1">
                    <p className="text-sm text-gray-600">
                      Total: <span className="font-medium">{totalByJurusan}</span>
                    </p>
                    <p className="text-sm text-gray-600">
                      Lolos: <span className="font-medium text-green-600">{completedByJurusan}</span>
                    </p>
                    <p className="text-sm text-gray-600">
                      Proses: <span className="font-medium text-yellow-600">{totalByJurusan - completedByJurusan}</span>
                    </p>
                  </div>
                  <div className="mt-2 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full" 
                      style={{ width: `${totalByJurusan > 0 ? (completedByJurusan / totalByJurusan) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Aktivitas Terbaru</h3>
          <div className="space-y-3">
            {eligibleStudents.slice(0, 5).map((student, index) => {
              if (!student) return null;
              const document = documents.find(doc => doc.studentId === student.id);
              return (
                <div key={student.id} className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {student.name} ({student.nim}) telah menyelesaikan pemberkasan repository
                    </p>
                    <p className="text-xs text-gray-500">
                      {document?.verifiedAt?.toLocaleDateString('id-ID')} - Jurusan {student.jurusan}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StafAdakDashboard;