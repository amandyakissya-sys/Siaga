import React, { useState } from 'react';
import { CheckCircle, XCircle, Clock, Upload, FileText, BookOpen, File, FolderOpen, Download, Eye } from 'lucide-react';
import { useData } from '../../contexts/DataContext';

const StafPerpustakaanDashboard: React.FC = () => {
  const { documents, students, verifyDocument, uploadBebasPustaka, userAccounts } = useData();
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  const pendingDocuments = documents.filter(doc => 
    doc.status === 'pending_verification' && doc.autoCheckPassed
  );

  const verifiedDocuments = documents.filter(doc => 
    doc.status === 'verified' || doc.status === 'payment_verified' || doc.status === 'completed'
  );

  const handleVerification = (documentId: string, approved: boolean) => {
    verifyDocument(documentId, approved);
  };

  const getStudentInfo = (studentId: string) => {
    // Find student by matching user account ID with student data
    const student = students.find(s => s.id === studentId);
    if (student) {
      // Get additional user account info
      const userAccount = userAccounts.find(u => u.email === student.email && u.role === 'mahasiswa');
      return { ...student, userAccount };
    }
    return null;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && selectedStudentId) {
      uploadBebasPustaka(selectedStudentId, file);
      alert('Bebas pustaka berhasil diupload!');
      setSelectedStudentId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard Staf Perpustakaan</h2>
        <p className="text-gray-600">Verifikasi dokumen mahasiswa dan kelola template</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center">
            <div className="bg-yellow-100 p-3 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Menunggu Verifikasi</p>
              <p className="text-2xl font-bold text-gray-900">{pendingDocuments.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Terverifikasi</p>
              <p className="text-2xl font-bold text-gray-900">{verifiedDocuments.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center">
            <div className="bg-emerald-100 p-3 rounded-lg">
              <Upload className="w-6 h-6 text-emerald-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Dokumen</p>
              <p className="text-2xl font-bold text-gray-900">{documents.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center">
            <div className="bg-teal-100 p-3 rounded-lg">
              <FileText className="w-6 h-6 text-teal-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Bebas Pustaka</p>
              <p className="text-2xl font-bold text-gray-900">
                {documents.filter(d => d.status === 'completed').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Document Preview and Verification */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Preview dan Verifikasi Dokumen</h3>
          
          {pendingDocuments.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Tidak ada dokumen yang menunggu verifikasi</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingDocuments.map((document) => {
                const student = getStudentInfo(document.studentId);
                return (
                  <div key={document.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h4 className="font-medium text-gray-900">{student?.name}</h4>
                        <p className="text-sm text-gray-600">NIM: {student?.nim}</p>
                        <p className="text-sm text-gray-600 capitalize">Jurusan: {student?.jurusan}</p>
                        <p className="text-sm text-gray-500">
                          Diupload: {document.uploadedAt.toLocaleDateString('id-ID')}
                        </p>
                      </div>
                      <div className="flex flex-col items-end space-y-2">
                        <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium text-green-600 bg-green-100">
                          <CheckCircle className="w-4 h-4" />
                          <span>Auto-Check Passed</span>
                        </span>
                      </div>
                    </div>
                    
                    {/* Document Files */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                      {[
                        { key: 'coverFile', label: 'Cover' },
                        { key: 'ktiLengkap', label: 'KTI Lengkap' },
                        { key: 'bab1', label: 'BAB 1' },
                        { key: 'bab2', label: 'BAB 2' },
                        { key: 'bab3', label: 'BAB 3' },
                        { key: 'bab4', label: 'BAB 4' },
                        { key: 'bab5', label: 'BAB 5' },
                        { key: 'lampiranFile', label: 'Lampiran' },
                        { key: 'pengesahanFile', label: 'Pengesahan' }
                      ].map((fileType) => (
                        <div key={fileType.key} className="text-center">
                          <div className={`p-2 rounded-lg ${document[fileType.key as keyof typeof document] ? 'bg-green-100' : 'bg-gray-100'}`}>
                            <File className={`w-6 h-6 mx-auto ${document[fileType.key as keyof typeof document] ? 'text-green-600' : 'text-gray-400'}`} />
                          </div>
                          <p className="text-xs mt-1 text-gray-600">{fileType.label}</p>
                          {document[fileType.key as keyof typeof document] && (
                            <div className="flex flex-col space-y-1 mt-1">
                              <button className="text-xs text-blue-600 hover:text-blue-700 flex items-center justify-center space-x-1 mx-auto">
                                <Eye className="w-3 h-3" />
                                <span>Preview</span>
                              </button>
                              <button className="text-xs text-green-600 hover:text-green-700 flex items-center justify-center space-x-1 mx-auto">
                                <Download className="w-3 h-3" />
                                <span>Download</span>
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Signature and Stamp Status */}
                    <div className="flex space-x-4 text-sm mb-4">
                      <span className={`flex items-center space-x-1 ${document.signatureDetected ? 'text-green-600' : 'text-red-600'}`}>
                        {document.signatureDetected ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                        <span>Tanda Tangan</span>
                      </span>
                      <span className={`flex items-center space-x-1 ${document.stampDetected ? 'text-green-600' : 'text-red-600'}`}>
                        {document.stampDetected ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                        <span>Stempel</span>
                      </span>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleVerification(document.id, false)}
                        className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-1 text-sm"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Tolak</span>
                      </button>
                      <button
                        onClick={() => handleVerification(document.id, true)}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-1 text-sm"
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span>Verifikasi</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Upload Bebas Pustaka Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Upload Bebas Pustaka</h3>
          
          {verifiedDocuments.filter(doc => doc.status === 'payment_verified').length === 0 ? (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Tidak ada mahasiswa yang siap untuk bebas pustaka</p>
            </div>
          ) : (
            <div className="space-y-4">
              {verifiedDocuments.filter(doc => doc.status === 'payment_verified').map((document) => {
                const student = getStudentInfo(document.studentId);
                return (
                  <div key={document.id} className="border border-gray-200 rounded-lg p-4 flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">{student?.name}</h4>
                      <p className="text-sm text-gray-600">NIM: {student?.nim}</p>
                      <p className="text-sm text-gray-600 capitalize">Jurusan: {student?.jurusan}</p>
                      <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium text-emerald-600 bg-emerald-100 mt-2">
                        <CheckCircle className="w-4 h-4" />
                        <span>Pembayaran Terverifikasi</span>
                      </span>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setSelectedStudentId(document.studentId)}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
                      >
                        <Upload className="w-4 h-4" />
                        <span>Upload Bebas Pustaka</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Bebas Pustaka Upload Modal */}
      {selectedStudentId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Upload Bebas Pustaka
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pilih File Bebas Pustaka
                </label>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileUpload}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Format yang didukung: PDF
                </p>
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setSelectedStudentId(null)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Batal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StafPerpustakaanDashboard;