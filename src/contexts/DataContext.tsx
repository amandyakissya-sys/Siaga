import React, { createContext, useContext, useState } from 'react';

export interface StudentDocument {
  id: string;
  studentId: string;
  coverFile?: File;
  ktiLengkap?: File;
  bab1?: File;
  bab2?: File;
  bab3?: File;
  bab4?: File;
  bab5?: File;
  lampiranFile?: File;
  pengesahanFile?: File;
  paymentProof?: File;
  status: 'incomplete' | 'pending_verification' | 'verified' | 'payment_pending' | 'payment_verified' | 'completed';
  autoCheckPassed: boolean;
  signatureDetected: boolean;
  stampDetected: boolean;
  libraryCleared: boolean;
  uploadedAt: Date;
  verifiedAt?: Date;
  paymentAt?: Date;
  bebasPustakaFile?: File;
}

export interface StudentData {
  id: string;
  name: string;
  nim: string;
  jurusan: 'keperawatan' | 'kebidanan' | 'sanitasi' | 'tlm' | 'gizi';
  email: string;
  createdAt: Date;
  bebasPustakaStatus: 'pending' | 'completed';
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'mahasiswa' | 'staf_perpustakaan' | 'staf_adak';
  nim?: string;
  jurusan?: 'keperawatan' | 'kebidanan' | 'sanitasi' | 'tlm' | 'gizi';
  createdAt: Date;
}

interface DataContextType {
  students: StudentData[];
  documents: StudentDocument[];
  userAccounts: UserAccount[];
  addStudent: (student: Omit<StudentData, 'id' | 'createdAt' | 'bebasPustakaStatus'>) => void;
  addUserAccount: (user: Omit<UserAccount, 'id' | 'createdAt'>) => void;
  authenticateUser: (email: string, password: string) => UserAccount | null;
  updateDocument: (documentId: string, updates: Partial<StudentDocument>) => void;
  uploadDocument: (studentId: string, type: string, file: File) => Promise<boolean>;
  verifyDocument: (documentId: string, approved: boolean) => void;
  getStudentDocument: (studentId: string) => StudentDocument | undefined;
  getCompletedStudents: () => StudentData[];
  uploadBebasPustaka: (studentId: string, file: File) => void;
  updateStudentStatus: (studentId: string, status: 'pending' | 'completed') => void;
}

const DataContext = createContext<DataContextType | null>(null);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [students, setStudents] = useState<StudentData[]>([
    // Data mahasiswa kosong - siap untuk input data baru
  ]);

  const [userAccounts, setUserAccounts] = useState<UserAccount[]>([
    {
      id: 'admin1',
      name: 'Admin SIAGA',
      email: 'admin@poltekkes.ac.id',
      password: 'admin123',
      role: 'admin',
      createdAt: new Date('2024-01-01')
    },
    {
      id: 'lib1',
      name: 'Librarian SIAGA',
      email: 'library@poltekkes.ac.id',
      password: 'library123',
      role: 'staf_perpustakaan',
      createdAt: new Date('2024-01-01')
    },
    {
      id: 'adak1',
      name: 'Staff Adak SIAGA',
      email: 'adak@poltekkes.ac.id',
      password: 'adak123',
      role: 'staf_adak',
      createdAt: new Date('2024-01-01')
    }
  ]);

  const [documents, setDocuments] = useState<StudentDocument[]>([
    // Data dokumen kosong - siap untuk input data baru
  ]);

  // Auto-checking function for signature and stamp detection
  const performAutoCheck = async (file: File): Promise<{ signatureDetected: boolean; stampDetected: boolean }> => {
    // Simulate signature and stamp detection
    // In real implementation, this would use image processing or AI
    const fileName = file.name.toLowerCase();
    const hasSignature = fileName.includes('signed') || fileName.includes('ttd') || Math.random() > 0.3;
    const hasStamp = fileName.includes('stamp') || fileName.includes('stempel') || Math.random() > 0.4;
    
    return {
      signatureDetected: hasSignature,
      stampDetected: hasStamp
    };
  };

  // File naming validation
  const validateFileName = (file: File, studentName: string, jurusan: string, type: string): boolean => {
    const expectedFormat = `${type}_${studentName.replace(/\s+/g, '_')}_${jurusan}`;
    const fileName = file.name.replace('.pdf', '');
    return fileName.toLowerCase().includes(expectedFormat.toLowerCase());
  };

  const addStudent = (student: Omit<StudentData, 'id' | 'createdAt' | 'bebasPustakaStatus'>) => {
    const newStudent: StudentData = {
      ...student,
      id: Date.now().toString(),
      createdAt: new Date(),
      bebasPustakaStatus: 'pending'
    };
    setStudents(prev => [...prev, newStudent]);
  };

  const addUserAccount = (user: Omit<UserAccount, 'id' | 'createdAt'>) => {
    const newUser: UserAccount = {
      ...user,
      id: Date.now().toString(),
      createdAt: new Date()
    };
    setUserAccounts(prev => [...prev, newUser]);
  };

  const authenticateUser = (email: string, password: string): UserAccount | null => {
    const user = userAccounts.find(u => u.email === email && u.password === password);
    return user || null;
  };

  const updateDocument = (documentId: string, updates: Partial<StudentDocument>) => {
    setDocuments(prev => 
      prev.map(doc => 
        doc.id === documentId ? { ...doc, ...updates } : doc
      )
    );
  };

  const uploadDocument = async (studentId: string, type: string, file: File): Promise<boolean> => {
    // File size validation (2MB)
    if (file.size > 2 * 1024 * 1024) {
      alert('Ukuran file tidak boleh lebih dari 2MB');
      return false;
    }

    // File format validation
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      alert('File harus berformat PDF');
      return false;
    }

    const student = students.find(s => s.id === studentId);
    if (!student) return false;

    // File naming validation
    if (!validateFileName(file, student.name, student.jurusan, type)) {
      alert(`Nama file harus mengikuti format: ${type}_${student.name.replace(/\s+/g, '_')}_${student.jurusan}.pdf`);
      return false;
    }

    const existingDoc = documents.find(doc => doc.studentId === studentId);
    
    if (existingDoc) {
      const updates: Partial<StudentDocument> = {};
      
      // Handle different document types
      if (type === 'cover') {
        updates.coverFile = file;
      } else if (type === 'lampiran') {
        updates.lampiranFile = file;
      } else if (type === 'kti_lengkap') {
        updates.ktiLengkap = file;
      } else if (type === 'bab1') {
        updates.bab1 = file;
      } else if (type === 'bab2') {
        updates.bab2 = file;
      } else if (type === 'bab3') {
        updates.bab3 = file;
      } else if (type === 'bab4') {
        updates.bab4 = file;
      } else if (type === 'bab5') {
        updates.bab5 = file;
      } else if (type === 'pengesahan') {
        // Perform auto-check for signature and stamp
        const autoCheckResult = await performAutoCheck(file);
        updates.pengesahanFile = file;
        updates.signatureDetected = autoCheckResult.signatureDetected;
        updates.stampDetected = autoCheckResult.stampDetected;
        
        if (!autoCheckResult.signatureDetected || !autoCheckResult.stampDetected) {
          alert('Dokumen pengesahan tidak memiliki tanda tangan atau stempel yang valid. Silakan upload ulang.');
          return false;
        }
      } else if (type === 'payment') {
        updates.paymentProof = file;
        updates.status = 'payment_verified';
        updates.paymentAt = new Date();
      }
      
      // Check if all required documents are uploaded
      const hasAllDocs = existingDoc.coverFile &&
                        (existingDoc.ktiLengkap || (existingDoc.bab1 && existingDoc.bab2 && existingDoc.bab3 && existingDoc.bab4 && existingDoc.bab5)) && 
                        (existingDoc.pengesahanFile || updates.pengesahanFile) &&
                        (existingDoc.signatureDetected || updates.signatureDetected) &&
                        (existingDoc.stampDetected || updates.stampDetected);
      
      if (hasAllDocs && type !== 'payment') {
        updates.autoCheckPassed = true;
        updates.status = 'pending_verification';
      }
      
      updateDocument(existingDoc.id, updates);
    } else {
      // Create new document record
      const autoCheckResult = type === 'pengesahan' ? await performAutoCheck(file) : { signatureDetected: false, stampDetected: false };
      
      if (type === 'pengesahan' && (!autoCheckResult.signatureDetected || !autoCheckResult.stampDetected)) {
        alert('Dokumen pengesahan tidak memiliki tanda tangan atau stempel yang valid. Silakan upload ulang.');
        return false;
      }
      
      const newDoc: StudentDocument = {
        id: Date.now().toString(),
        studentId,
        status: 'incomplete',
        autoCheckPassed: false,
        signatureDetected: autoCheckResult.signatureDetected,
        stampDetected: autoCheckResult.stampDetected,
        libraryCleared: false,
        uploadedAt: new Date()
      };
      
      if (type === 'cover') newDoc.coverFile = file;
      if (type === 'lampiran') newDoc.lampiranFile = file;
      if (type === 'kti_lengkap') newDoc.ktiLengkap = file;
      if (type === 'bab1') newDoc.bab1 = file;
      if (type === 'bab2') newDoc.bab2 = file;
      if (type === 'bab3') newDoc.bab3 = file;
      if (type === 'bab4') newDoc.bab4 = file;
      if (type === 'bab5') newDoc.bab5 = file;
      if (type === 'pengesahan') newDoc.pengesahanFile = file;
      if (type === 'payment') {
        newDoc.paymentProof = file;
        newDoc.status = 'payment_verified';
        newDoc.paymentAt = new Date();
      }
      
      setDocuments(prev => [...prev, newDoc]);
    }
    
    return true;
  };

  const verifyDocument = (documentId: string, approved: boolean) => {
    updateDocument(documentId, {
      status: approved ? 'verified' : 'incomplete',
      verifiedAt: approved ? new Date() : undefined
    });
  };

  const getStudentDocument = (studentId: string) => {
    return documents.find(doc => doc.studentId === studentId);
  };

  const getCompletedStudents = () => {
    return students.filter(student => student.bebasPustakaStatus === 'completed');
  };

  const uploadBebasPustaka = (studentId: string, file: File) => {
    const document = documents.find(doc => doc.studentId === studentId);
    if (document) {
      updateDocument(document.id, {
        bebasPustakaFile: file,
        status: 'completed',
        libraryCleared: true
      });
      updateStudentStatus(studentId, 'completed');
    }
  };

  const updateStudentStatus = (studentId: string, status: 'pending' | 'completed') => {
    setStudents(prev => 
      prev.map(student => 
        student.id === studentId ? { ...student, bebasPustakaStatus: status } : student
      )
    );
  };

  const value: DataContextType = {
    students,
    documents,
    userAccounts,
    addStudent,
    addUserAccount,
    authenticateUser,
    updateDocument,
    uploadDocument,
    verifyDocument,
    getStudentDocument,
    getCompletedStudents,
    uploadBebasPustaka,
    updateStudentStatus
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};