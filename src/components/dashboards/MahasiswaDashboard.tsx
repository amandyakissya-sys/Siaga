import React, { useState } from 'react';
import { Upload, CheckCircle, XCircle, Clock, Download, CreditCard, AlertTriangle, MessageCircle, FileText, Eye } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';

const MahasiswaDashboard: React.FC = () => {
  const { user } = useAuth();
  const { getStudentDocument, uploadDocument, students } = useData();
  const [uploadType, setUploadType] = useState<string | null>(null);

  // Find student data by matching email
  const studentData = students.find(s => s.email === user?.email);
  const document = studentData ? getStudentDocument(studentData.id) : undefined;
  
  const getStatusInfo = (status: string) => {
    const statusMap = {
      incomplete: { 
        text: 'Belum Lengkap', 
        color: 'text-red-600 bg-red-100', 
        icon: XCircle 
      },
      pending_verification: { 
        text: 'Menunggu Verifikasi', 
        color: 'text-yellow-600 bg-yellow-100', 
        icon: Clock 
      },
      verified: { 
        text: 'Terverifikasi', 
        color: 'text-green-600 bg-green-100', 
        icon: CheckCircle 
      },
      payment_pending: { 
        text: 'Menunggu Pembayaran', 
        color: 'text-orange-600 bg-orange-100', 
        icon: CreditCard 
      },
      payment_verified: { 
        text: 'Pembayaran Terverifikasi', 
        color: 'text-emerald-600 bg-emerald-100', 
        icon: CheckCircle 
      },
      completed: { 
        text: 'Selesai', 
        color: 'text-green-600 bg-green-100', 
        icon: CheckCircle 
      }
    };
    return statusMap[status as keyof typeof statusMap] || statusMap.incomplete;
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && uploadType && user?.id) {
      const success = await uploadDocument(user.id, uploadType, file);
      if (success) {
        alert('File berhasil diupload!');
      }
      setUploadType(null);
    }
  };

  const handleWhatsAppConfirmation = () => {
    const message = `Halo, saya ${user?.name} (NIM: ${user?.nim}) dari jurusan ${user?.jurusan}. Saya telah mengupload bukti pembayaran bebas pustaka. Mohon untuk diverifikasi. Terima kasih.`;
    const whatsappUrl = `https://wa.me/082199015576?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const statusInfo = document ? getStatusInfo(document.status) : getStatusInfo('incomplete');
  const StatusIcon = statusInfo.icon;

  const documentTypes = [
    { id: 'cover', name: 'Cover KTI', file: document?.coverFile },
    { id: 'kti_lengkap', name: 'KTI Lengkap', file: document?.ktiLengkap },
    { id: 'bab1', name: 'BAB 1 - Pendahuluan', file: document?.bab1 },
    { id: 'bab2', name: 'BAB 2 - Tinjauan Pustaka', file: document?.bab2 },
    { id: 'bab3', name: 'BAB 3 - Metodologi', file: document?.bab3 },
    { id: 'bab4', name: 'BAB 4 - Hasil dan Pembahasan', file: document?.bab4 },
    { id: 'bab5', name: 'BAB 5 - Kesimpulan', file: document?.bab5 },
    { id: 'lampiran', name: 'Lampiran KTI', file: document?.lampiranFile },
    { id: 'pengesahan', name: 'Lembar Pengesahan', file: document?.pengesahanFile }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Dashboard Mahasiswa</h2>
          <p className="text-gray-600">Selamat datang, {user?.name}</p>
        </div>
      </div>

      {/* Student Info Card */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Informasi Mahasiswa</h3>
        {studentData ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Nama</p>
              <p className="font-medium text-gray-900">{studentData.name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">NIM</p>
              <p className="font-medium text-gray-900">{studentData.nim}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Jurusan</p>
              <p className="font-medium text-gray-900 capitalize">{studentData.jurusan}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Status</p>
              <span className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium ${statusInfo.color}`}>
                <StatusIcon className="w-4 h-4" />
                <span>{statusInfo.text}</span>
              </span>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-red-600">Data mahasiswa tidak ditemukan. Hubungi admin untuk menambahkan data Anda.</p>
          </div>
        )}
      </div>

      {/* File Naming Guidelines */}
      <div className="bg-green-50 border border-green-200 rounded-xl p-6">
        <div className="flex items-center space-x-2 mb-3">
          <AlertTriangle className="w-5 h-5 text-green-600" />
          <h3 className="text-lg font-semibold text-green-900">Ketentuan Upload File</h3>
        </div>
        <div className="space-y-2 text-sm text-green-700">
          <p>• Format file: PDF</p>
          <p>• Ukuran maksimal: 2MB</p>
          <p>• Nama file: [Jenis]_[Nama Mahasiswa]_[Jurusan].pdf</p>
          <p>• Contoh: Bab1_Ahmad_Rizki_keperawatan.pdf</p>
          <p>• Lembar pengesahan harus memiliki tanda tangan dan stempel yang jelas</p>
        </div>
      </div>

      {/* Document Upload Section */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Upload Dokumen KTI</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {documentTypes.map((docType) => (
            <div key={docType.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-900">{docType.name}</h4>
                {docType.file ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-500" />
                )}
              </div>
              <p className="text-sm text-gray-600 mb-3">
                {docType.id === 'pengesahan' 
                  ? 'Upload lembar pengesahan dengan tanda tangan dan stempel'
                  : docType.id === 'cover'
                  ? 'Upload cover/sampul KTI dalam format PDF'
                  : docType.id === 'lampiran'
                  ? 'Upload lampiran KTI (jika ada) dalam format PDF'
                  : `Upload ${docType.name} dalam format PDF`
                }
              </p>
              {!docType.file && (
                <button
                  onClick={() => setUploadType(docType.id)}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2 text-sm"
                >
                  <Upload className="w-4 h-4" />
                  <span>Upload</span>
                </button>
              )}
              {docType.file && (
                <div className="space-y-2">
                  <p className="text-sm text-green-600">✓ File sudah diupload</p>
                  <div className="flex space-x-2">
                    <button className="bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700 transition-colors flex items-center space-x-1">
                      <Eye className="w-3 h-3" />
                      <span>Preview</span>
                    </button>
                    <button className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700 transition-colors flex items-center space-x-1">
                      <Download className="w-3 h-3" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Auto-check Status */}
        {document && document.autoCheckPassed && (
          <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <h4 className="font-medium text-green-900">Auto-Check Berhasil</h4>
            </div>
            <p className="text-sm text-green-700 mt-1">
              Dokumen Anda telah lolos auto-checking dan sedang menunggu verifikasi dari staf perpustakaan.
            </p>
          </div>
        )}

        {/* Signature/Stamp Detection Status */}
        {document && document.pengesahanFile && (
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Status Deteksi Dokumen Pengesahan</h4>
            <div className="flex space-x-4 text-sm">
              <span className={`flex items-center space-x-1 ${document.signatureDetected ? 'text-green-600' : 'text-red-600'}`}>
                {document.signatureDetected ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                <span>Tanda Tangan</span>
              </span>
              <span className={`flex items-center space-x-1 ${document.stampDetected ? 'text-green-600' : 'text-red-600'}`}>
                {document.stampDetected ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                <span>Stempel</span>
              </span>
            </div>
          </div>
        )}

        {/* Payment Section */}
        {document?.status === 'verified' && (
          <div className="mt-6 p-4 bg-orange-50 border border-orange-200 rounded-lg">
            <div className="flex items-center space-x-2">
              <CreditCard className="w-5 h-5 text-orange-500" />
              <h4 className="font-medium text-orange-900">Pembayaran Bebas Pustaka</h4>
            </div>
            <p className="text-sm text-orange-700 mt-1 mb-3">
              Dokumen Anda telah diverifikasi. Silakan lakukan pembayaran bebas pustaka dan upload bukti pembayaran.
            </p>
            <div className="flex space-x-3">
              {!document?.paymentProof && (
                <button
                  onClick={() => setUploadType('payment')}
                  className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors flex items-center space-x-2"
                >
                  <Upload className="w-4 h-4" />
                  <span>Upload Bukti Pembayaran</span>
                </button>
              )}
              {document?.paymentProof && (
                <button
                  onClick={handleWhatsAppConfirmation}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Konfirmasi via WhatsApp</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Download Section */}
        {document?.status === 'completed' && document?.bebasPustakaFile && (
          <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center space-x-2">
              <Download className="w-5 h-5 text-green-500" />
              <h4 className="font-medium text-green-900">Bebas Pustaka Tersedia</h4>
            </div>
            <p className="text-sm text-green-700 mt-1 mb-3">
              Selamat! Anda dapat mendownload sertifikat bebas pustaka.
            </p>
            <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2">
              <Download className="w-4 h-4" />
              <span>Download Bebas Pustaka</span>
            </button>
          </div>
        )}
      </div>

      {/* File Upload Modal */}
      {uploadType && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Upload {documentTypes.find(d => d.id === uploadType)?.name}
            </h3>
            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-700">
                <strong>Format nama file:</strong><br/>
                {uploadType}_{studentData?.name?.replace(/\s+/g, '_')}_{studentData?.jurusan}.pdf
              </p>
            </div>
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileUpload}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <div className="flex space-x-3 pt-4">
              <button
                onClick={() => setUploadType(null)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MahasiswaDashboard;