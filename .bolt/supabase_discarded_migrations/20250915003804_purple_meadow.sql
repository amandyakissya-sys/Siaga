/*
  # SIAGA Database Schema

  1. New Tables
    - `users` - Data pengguna sistem (admin, mahasiswa, staf_perpustakaan, staf_adak)
    - `students` - Data mahasiswa yang akan yudisium
    - `documents` - Data dokumen KTI yang diupload mahasiswa
    - `document_files` - File-file dokumen yang diupload
    - `verification_logs` - Log verifikasi dokumen oleh staf perpustakaan
    - `payment_records` - Record pembayaran bebas pustaka
    - `auto_check_results` - Hasil auto-checking sistem
    - `bebas_pustaka` - Data bebas pustaka yang sudah diterbitkan
    - `system_settings` - Pengaturan sistem

  2. Security
    - Enable RLS on all tables
    - Add policies for role-based access control
    - Students can only access their own data
    - Staff can access data according to their roles
    - Admin has full access

  3. Features
    - Auto-checking for signature and stamp detection
    - File upload validation
    - Payment tracking
    - Document verification workflow
    - WhatsApp integration settings
*/

-- Create users table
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

-- Create indexes for users
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Enable RLS for users
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Create policies for users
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

-- Create students table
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

-- Create indexes for students
CREATE INDEX IF NOT EXISTS idx_students_nim ON students(nim);
CREATE INDEX IF NOT EXISTS idx_students_user_id ON students(user_id);
CREATE INDEX IF NOT EXISTS idx_students_jurusan ON students(jurusan);

-- Enable RLS for students
ALTER TABLE students ENABLE ROW LEVEL SECURITY;

-- Create policies for students
CREATE POLICY "Students can read own data"
  ON students
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admin can insert students"
  ON students
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admin and staff can read all students"
  ON students
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role IN ('admin', 'staf_perpustakaan', 'staf_adak')
    )
  );

-- Create documents table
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

-- Create indexes for documents
CREATE INDEX IF NOT EXISTS idx_documents_student_id ON documents(student_id);
CREATE INDEX IF NOT EXISTS idx_documents_status ON documents(status);

-- Enable RLS for documents
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

-- Create policies for documents
CREATE POLICY "Students can read own documents"
  ON documents
  FOR SELECT
  TO authenticated
  USING (
    student_id IN (
      SELECT id FROM students WHERE user_id = auth.uid()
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

CREATE POLICY "Staff can read all documents"
  ON documents
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role IN ('admin', 'staf_perpustakaan', 'staf_adak')
    )
  );

CREATE POLICY "Staff can update documents"
  ON documents
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role IN ('staf_perpustakaan', 'staf_adak')
    )
  );

-- Create document_files table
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

-- Create indexes for document_files
CREATE INDEX IF NOT EXISTS idx_document_files_document_id ON document_files(document_id);
CREATE INDEX IF NOT EXISTS idx_document_files_file_type ON document_files(file_type);

-- Enable RLS for document_files
ALTER TABLE document_files ENABLE ROW LEVEL SECURITY;

-- Create policies for document_files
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
      WHERE id = auth.uid() AND role IN ('admin', 'staf_perpustakaan', 'staf_adak')
    )
  );

-- Create verification_logs table
CREATE TABLE IF NOT EXISTS verification_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid REFERENCES documents(id) ON DELETE CASCADE,
  verifier_id uuid REFERENCES users(id),
  action text NOT NULL CHECK (action IN ('approved', 'rejected', 'pending')),
  notes text,
  verified_at timestamptz DEFAULT now()
);

-- Create indexes for verification_logs
CREATE INDEX IF NOT EXISTS idx_verification_logs_document_id ON verification_logs(document_id);

-- Enable RLS for verification_logs
ALTER TABLE verification_logs ENABLE ROW LEVEL SECURITY;

-- Create policies for verification_logs
CREATE POLICY "Staff can read verification logs"
  ON verification_logs
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role IN ('admin', 'staf_perpustakaan', 'staf_adak')
    )
  );

CREATE POLICY "Staff can insert verification logs"
  ON verification_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role IN ('staf_perpustakaan', 'staf_adak')
    )
  );

-- Create payment_records table
CREATE TABLE IF NOT EXISTS payment_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES students(id) ON DELETE CASCADE,
  amount numeric(10,2) NOT NULL DEFAULT 0.00,
  payment_method text,
  payment_proof_file text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected')),
  verified_by uuid REFERENCES users(id),
  payment_date timestamptz,
  verified_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for payment_records
CREATE INDEX IF NOT EXISTS idx_payment_records_student_id ON payment_records(student_id);

-- Enable RLS for payment_records
ALTER TABLE payment_records ENABLE ROW LEVEL SECURITY;

-- Create policies for payment_records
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
      WHERE id = auth.uid() AND role IN ('admin', 'staf_perpustakaan', 'staf_adak')
    )
  );

-- Create auto_check_results table
CREATE TABLE IF NOT EXISTS auto_check_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid REFERENCES documents(id) ON DELETE CASCADE,
  file_type text NOT NULL,
  check_type text NOT NULL CHECK (check_type IN ('file_format', 'file_size', 'file_naming', 'signature_detection', 'stamp_detection')),
  result boolean NOT NULL,
  confidence_score numeric(3,2),
  error_message text,
  checked_at timestamptz DEFAULT now()
);

-- Enable RLS for auto_check_results
ALTER TABLE auto_check_results ENABLE ROW LEVEL SECURITY;

-- Create bebas_pustaka table
CREATE TABLE IF NOT EXISTS bebas_pustaka (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES students(id) ON DELETE CASCADE,
  certificate_number text UNIQUE NOT NULL,
  file_path text NOT NULL,
  issued_by uuid REFERENCES users(id),
  issued_at timestamptz DEFAULT now(),
  is_active boolean DEFAULT true
);

-- Create indexes for bebas_pustaka
CREATE INDEX IF NOT EXISTS idx_bebas_pustaka_student_id ON bebas_pustaka(student_id);

-- Enable RLS for bebas_pustaka
ALTER TABLE bebas_pustaka ENABLE ROW LEVEL SECURITY;

-- Create policies for bebas_pustaka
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
      WHERE id = auth.uid() AND role IN ('admin', 'staf_perpustakaan', 'staf_adak')
    )
  );

-- Create system_settings table
CREATE TABLE IF NOT EXISTS system_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key text UNIQUE NOT NULL,
  setting_value text NOT NULL,
  description text,
  updated_by uuid REFERENCES users(id),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS for system_settings
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

-- Insert default system settings
INSERT INTO system_settings (setting_key, setting_value, description) VALUES
  ('max_file_size_mb', '2', 'Maximum file size in MB'),
  ('allowed_file_types', 'pdf', 'Allowed file types for upload'),
  ('whatsapp_number', '082199015576', 'WhatsApp number for confirmation'),
  ('auto_check_enabled', 'true', 'Enable auto-checking feature'),
  ('signature_detection_enabled', 'true', 'Enable signature detection'),
  ('stamp_detection_enabled', 'true', 'Enable stamp detection')
ON CONFLICT (setting_key) DO NOTHING;