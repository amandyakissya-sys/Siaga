/*
  # SIAGA Database Schema
  
  Database schema untuk Sistem Informasi Arsip dengan Auto-Checking (SIAGA)
  
  ## Tables Overview:
  1. users - Data pengguna sistem (admin, mahasiswa, staf)
  2. students - Data mahasiswa yang akan yudisium
  3. documents - Data dokumen KTI yang diupload
  4. document_files - File-file dokumen yang diupload
  5. verification_logs - Log verifikasi dokumen
  6. payment_records - Record pembayaran bebas pustaka
  7. auto_check_results - Hasil auto-checking sistem
  8. bebas_pustaka - Data bebas pustaka yang sudah diterbitkan
*/

-- Table: users
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  role text NOT NULL CHECK (role IN ('admin', 'mahasiswa', 'staf_perpustakaan', 'staf_adak')),
  nim text,
  jurusan text CHECK (jurusan IN ('keperawatan', 'kebidanan', 'sanitasi', 'tlm', 'gizi')),
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Table: students
CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL,
  nim text UNIQUE NOT NULL,
  jurusan text NOT NULL CHECK (jurusan IN ('keperawatan', 'kebidanan', 'sanitasi', 'tlm', 'gizi')),
  email text NOT NULL,
  bebas_pustaka_status text DEFAULT 'pending' CHECK (bebas_pustaka_status IN ('pending', 'completed')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Table: documents
CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES students(id) ON DELETE CASCADE,
  status text DEFAULT 'incomplete' CHECK (status IN ('incomplete', 'pending_verification', 'verified', 'payment_pending', 'payment_verified', 'completed')),
  auto_check_passed boolean DEFAULT false,
  signature_detected boolean DEFAULT false,
  stamp_detected boolean DEFAULT false,
  library_cleared boolean DEFAULT false,
  uploaded_at timestamptz DEFAULT now(),
  verified_at timestamptz,
  payment_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Table: document_files
CREATE TABLE IF NOT EXISTS document_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid REFERENCES documents(id) ON DELETE CASCADE,
  file_type text NOT NULL CHECK (file_type IN ('cover', 'kti_lengkap', 'bab1', 'bab2', 'bab3', 'bab4', 'bab5', 'lampiran', 'pengesahan', 'payment_proof', 'bebas_pustaka')),
  file_name text NOT NULL,
  file_path text NOT NULL,
  file_size integer NOT NULL,
  mime_type text NOT NULL,
  uploaded_at timestamptz DEFAULT now()
);

-- Table: verification_logs
CREATE TABLE IF NOT EXISTS verification_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid REFERENCES documents(id) ON DELETE CASCADE,
  verifier_id uuid REFERENCES users(id),
  action text NOT NULL CHECK (action IN ('approved', 'rejected', 'pending')),
  notes text,
  verified_at timestamptz DEFAULT now()
);

-- Table: payment_records
CREATE TABLE IF NOT EXISTS payment_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES students(id) ON DELETE CASCADE,
  amount decimal(10,2) NOT NULL DEFAULT 0.00,
  payment_method text,
  payment_proof_file text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected')),
  verified_by uuid REFERENCES users(id),
  payment_date timestamptz,
  verified_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Table: auto_check_results
CREATE TABLE IF NOT EXISTS auto_check_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid REFERENCES documents(id) ON DELETE CASCADE,
  file_type text NOT NULL,
  check_type text NOT NULL CHECK (check_type IN ('file_format', 'file_size', 'file_naming', 'signature_detection', 'stamp_detection')),
  result boolean NOT NULL,
  confidence_score decimal(3,2),
  error_message text,
  checked_at timestamptz DEFAULT now()
);

-- Table: bebas_pustaka
CREATE TABLE IF NOT EXISTS bebas_pustaka (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES students(id) ON DELETE CASCADE,
  certificate_number text UNIQUE NOT NULL,
  file_path text NOT NULL,
  issued_by uuid REFERENCES users(id),
  issued_at timestamptz DEFAULT now(),
  is_active boolean DEFAULT true
);

-- Table: system_settings
CREATE TABLE IF NOT EXISTS system_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key text UNIQUE NOT NULL,
  setting_value text NOT NULL,
  description text,
  updated_by uuid REFERENCES users(id),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE verification_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE auto_check_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE bebas_pustaka ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can read own data"
  ON users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own data"
  ON users
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

-- RLS Policies for students table
CREATE POLICY "Students can read own data"
  ON students
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admin and staff can read all students"
  ON students
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role IN ('admin', 'staf_perpustakaan', 'staf_adak')
    )
  );

CREATE POLICY "Admin can insert students"
  ON students
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role = 'admin'
    )
  );

-- RLS Policies for documents table
CREATE POLICY "Students can read own documents"
  ON documents
  FOR SELECT
  TO authenticated
  USING (
    student_id IN (
      SELECT id FROM students WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Staff can read all documents"
  ON documents
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role IN ('admin', 'staf_perpustakaan', 'staf_adak')
    )
  );

CREATE POLICY "Students can insert own documents"
  ON documents
  FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id IN (
      SELECT id FROM students WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Staff can update documents"
  ON documents
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role IN ('staf_perpustakaan', 'staf_adak')
    )
  );

-- RLS Policies for document_files table
CREATE POLICY "Students can read own document files"
  ON document_files
  FOR SELECT
  TO authenticated
  USING (
    document_id IN (
      SELECT d.id FROM documents d
      JOIN students s ON d.student_id = s.id
      WHERE s.user_id = auth.uid()
    )
  );

CREATE POLICY "Staff can read all document files"
  ON document_files
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role IN ('admin', 'staf_perpustakaan', 'staf_adak')
    )
  );

-- RLS Policies for verification_logs table
CREATE POLICY "Staff can read verification logs"
  ON verification_logs
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role IN ('admin', 'staf_perpustakaan', 'staf_adak')
    )
  );

CREATE POLICY "Staff can insert verification logs"
  ON verification_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role IN ('staf_perpustakaan', 'staf_adak')
    )
  );

-- RLS Policies for payment_records table
CREATE POLICY "Students can read own payment records"
  ON payment_records
  FOR SELECT
  TO authenticated
  USING (
    student_id IN (
      SELECT id FROM students WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Staff can read all payment records"
  ON payment_records
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role IN ('admin', 'staf_perpustakaan', 'staf_adak')
    )
  );

-- RLS Policies for bebas_pustaka table
CREATE POLICY "Students can read own bebas pustaka"
  ON bebas_pustaka
  FOR SELECT
  TO authenticated
  USING (
    student_id IN (
      SELECT id FROM students WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Staff can read all bebas pustaka"
  ON bebas_pustaka
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role IN ('admin', 'staf_perpustakaan', 'staf_adak')
    )
  );

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_students_nim ON students(nim);
CREATE INDEX IF NOT EXISTS idx_students_jurusan ON students(jurusan);
CREATE INDEX IF NOT EXISTS idx_students_user_id ON students(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_student_id ON documents(student_id);
CREATE INDEX IF NOT EXISTS idx_documents_status ON documents(status);
CREATE INDEX IF NOT EXISTS idx_document_files_document_id ON document_files(document_id);
CREATE INDEX IF NOT EXISTS idx_document_files_file_type ON document_files(file_type);
CREATE INDEX IF NOT EXISTS idx_verification_logs_document_id ON verification_logs(document_id);
CREATE INDEX IF NOT EXISTS idx_payment_records_student_id ON payment_records(student_id);
CREATE INDEX IF NOT EXISTS idx_bebas_pustaka_student_id ON bebas_pustaka(student_id);

-- Insert default system settings
INSERT INTO system_settings (setting_key, setting_value, description) VALUES
('max_file_size_mb', '2', 'Maximum file size in MB for document uploads'),
('allowed_file_types', 'pdf', 'Allowed file types for document uploads'),
('whatsapp_number', '082199015576', 'WhatsApp number for payment confirmation'),
('auto_check_enabled', 'true', 'Enable automatic document checking'),
('signature_detection_enabled', 'true', 'Enable signature detection in documents'),
('stamp_detection_enabled', 'true', 'Enable stamp detection in documents')
ON CONFLICT (setting_key) DO NOTHING;