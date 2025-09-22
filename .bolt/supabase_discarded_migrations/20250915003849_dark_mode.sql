/*
  # Insert Sample Data for SIAGA

  1. Sample Users
    - 1 Admin user
    - 5 Mahasiswa users (different jurusan)
    - 1 Staff Perpustakaan user
    - 1 Staff Adak user

  2. Sample Students
    - Corresponding student records for mahasiswa users

  3. Sample Documents
    - Various stages of document processing
    - Sample verification logs
    - Sample payment records

  4. Sample Auto-check Results
    - Different check types and results
*/

-- Insert sample users (passwords are hashed versions of simple passwords for demo)
INSERT INTO users (id, name, email, password_hash, role, nim, jurusan, is_active) VALUES
  ('admin-001', 'Admin SIAGA', 'admin@poltekkes.ac.id', '$2b$10$rQZ8kqVZ8qVZ8qVZ8qVZ8O', 'admin', NULL, NULL, true),
  ('mhs-001', 'Ahmad Rizki Pratama', 'ahmad.rizki@student.poltekkes.ac.id', '$2b$10$rQZ8kqVZ8qVZ8qVZ8qVZ8O', 'mahasiswa', '2021001', 'keperawatan', true),
  ('mhs-002', 'Siti Nurhaliza', 'siti.nurhaliza@student.poltekkes.ac.id', '$2b$10$rQZ8kqVZ8qVZ8qVZ8qVZ8O', 'mahasiswa', '2021002', 'kebidanan', true),
  ('mhs-003', 'Muhammad Fadli', 'muhammad.fadli@student.poltekkes.ac.id', '$2b$10$rQZ8kqVZ8qVZ8qVZ8qVZ8O', 'mahasiswa', '2021003', 'sanitasi', true),
  ('mhs-004', 'Aisyah Putri', 'aisyah.putri@student.poltekkes.ac.id', '$2b$10$rQZ8kqVZ8qVZ8qVZ8qVZ8O', 'mahasiswa', '2021004', 'tlm', true),
  ('mhs-005', 'Rahmat Hidayat', 'rahmat.hidayat@student.poltekkes.ac.id', '$2b$10$rQZ8kqVZ8qVZ8qVZ8qVZ8O', 'mahasiswa', '2021005', 'gizi', true),
  ('staff-lib', 'Dr. Librarian SIAGA', 'library@poltekkes.ac.id', '$2b$10$rQZ8kqVZ8qVZ8qVZ8qVZ8O', 'staf_perpustakaan', NULL, NULL, true),
  ('staff-adak', 'Staff Adak SIAGA', 'adak@poltekkes.ac.id', '$2b$10$rQZ8kqVZ8qVZ8qVZ8qVZ8O', 'staf_adak', NULL, NULL, true)
ON CONFLICT (id) DO NOTHING;

-- Insert sample students
INSERT INTO students (id, user_id, name, nim, jurusan, email, bebas_pustaka_status) VALUES
  ('std-001', 'mhs-001', 'Ahmad Rizki Pratama', '2021001', 'keperawatan', 'ahmad.rizki@student.poltekkes.ac.id', 'pending'),
  ('std-002', 'mhs-002', 'Siti Nurhaliza', '2021002', 'kebidanan', 'siti.nurhaliza@student.poltekkes.ac.id', 'completed'),
  ('std-003', 'mhs-003', 'Muhammad Fadli', '2021003', 'sanitasi', 'muhammad.fadli@student.poltekkes.ac.id', 'pending'),
  ('std-004', 'mhs-004', 'Aisyah Putri', '2021004', 'tlm', 'aisyah.putri@student.poltekkes.ac.id', 'pending'),
  ('std-005', 'mhs-005', 'Rahmat Hidayat', '2021005', 'gizi', 'rahmat.hidayat@student.poltekkes.ac.id', 'completed')
ON CONFLICT (id) DO NOTHING;

-- Insert sample documents
INSERT INTO documents (id, student_id, status, auto_check_passed, signature_detected, stamp_detected, library_cleared, uploaded_at, verified_at) VALUES
  ('doc-001', 'std-001', 'pending_verification', true, true, true, false, now() - interval '2 days', NULL),
  ('doc-002', 'std-002', 'completed', true, true, true, true, now() - interval '10 days', now() - interval '5 days'),
  ('doc-003', 'std-003', 'incomplete', false, false, false, false, now() - interval '1 day', NULL),
  ('doc-004', 'std-004', 'verified', true, true, true, false, now() - interval '3 days', now() - interval '1 day'),
  ('doc-005', 'std-005', 'completed', true, true, true, true, now() - interval '15 days', now() - interval '8 days')
ON CONFLICT (id) DO NOTHING;

-- Insert sample document files
INSERT INTO document_files (document_id, file_type, file_name, file_path, file_size, mime_type) VALUES
  ('doc-001', 'cover', 'Cover_Ahmad_Rizki_Pratama_keperawatan.pdf', '/uploads/doc-001/cover.pdf', 1024000, 'application/pdf'),
  ('doc-001', 'kti_lengkap', 'KTI_Lengkap_Ahmad_Rizki_Pratama_keperawatan.pdf', '/uploads/doc-001/kti_lengkap.pdf', 2048000, 'application/pdf'),
  ('doc-001', 'pengesahan', 'Pengesahan_Ahmad_Rizki_Pratama_keperawatan.pdf', '/uploads/doc-001/pengesahan.pdf', 512000, 'application/pdf'),
  
  ('doc-002', 'cover', 'Cover_Siti_Nurhaliza_kebidanan.pdf', '/uploads/doc-002/cover.pdf', 1024000, 'application/pdf'),
  ('doc-002', 'bab1', 'Bab1_Siti_Nurhaliza_kebidanan.pdf', '/uploads/doc-002/bab1.pdf', 512000, 'application/pdf'),
  ('doc-002', 'bab2', 'Bab2_Siti_Nurhaliza_kebidanan.pdf', '/uploads/doc-002/bab2.pdf', 768000, 'application/pdf'),
  ('doc-002', 'bab3', 'Bab3_Siti_Nurhaliza_kebidanan.pdf', '/uploads/doc-002/bab3.pdf', 512000, 'application/pdf'),
  ('doc-002', 'bab4', 'Bab4_Siti_Nurhaliza_kebidanan.pdf', '/uploads/doc-002/bab4.pdf', 1024000, 'application/pdf'),
  ('doc-002', 'bab5', 'Bab5_Siti_Nurhaliza_kebidanan.pdf', '/uploads/doc-002/bab5.pdf', 256000, 'application/pdf'),
  ('doc-002', 'pengesahan', 'Pengesahan_Siti_Nurhaliza_kebidanan.pdf', '/uploads/doc-002/pengesahan.pdf', 512000, 'application/pdf'),
  ('doc-002', 'lampiran', 'Lampiran_Siti_Nurhaliza_kebidanan.pdf', '/uploads/doc-002/lampiran.pdf', 1536000, 'application/pdf'),
  
  ('doc-004', 'cover', 'Cover_Aisyah_Putri_tlm.pdf', '/uploads/doc-004/cover.pdf', 1024000, 'application/pdf'),
  ('doc-004', 'kti_lengkap', 'KTI_Lengkap_Aisyah_Putri_tlm.pdf', '/uploads/doc-004/kti_lengkap.pdf', 2048000, 'application/pdf'),
  ('doc-004', 'pengesahan', 'Pengesahan_Aisyah_Putri_tlm.pdf', '/uploads/doc-004/pengesahan.pdf', 512000, 'application/pdf')
ON CONFLICT DO NOTHING;

-- Insert sample verification logs
INSERT INTO verification_logs (document_id, verifier_id, action, notes) VALUES
  ('doc-002', 'staff-lib', 'approved', 'Dokumen lengkap dan sesuai ketentuan'),
  ('doc-004', 'staff-lib', 'approved', 'Dokumen telah diverifikasi dan disetujui'),
  ('doc-005', 'staff-lib', 'approved', 'Semua berkas lengkap dan valid')
ON CONFLICT DO NOTHING;

-- Insert sample payment records
INSERT INTO payment_records (student_id, amount, payment_method, status, verified_by, payment_date, verified_at) VALUES
  ('std-002', 50000.00, 'Transfer Bank', 'verified', 'staff-lib', now() - interval '6 days', now() - interval '5 days'),
  ('std-004', 50000.00, 'Transfer Bank', 'pending', NULL, now() - interval '1 day', NULL),
  ('std-005', 50000.00, 'Cash', 'verified', 'staff-lib', now() - interval '9 days', now() - interval '8 days')
ON CONFLICT DO NOTHING;

-- Insert sample auto-check results
INSERT INTO auto_check_results (document_id, file_type, check_type, result, confidence_score) VALUES
  ('doc-001', 'pengesahan', 'signature_detection', true, 0.95),
  ('doc-001', 'pengesahan', 'stamp_detection', true, 0.88),
  ('doc-001', 'cover', 'file_format', true, 1.00),
  ('doc-001', 'kti_lengkap', 'file_size', true, 1.00),
  
  ('doc-002', 'pengesahan', 'signature_detection', true, 0.92),
  ('doc-002', 'pengesahan', 'stamp_detection', true, 0.90),
  ('doc-002', 'bab1', 'file_naming', true, 1.00),
  ('doc-002', 'bab2', 'file_naming', true, 1.00),
  
  ('doc-003', 'pengesahan', 'signature_detection', false, 0.15),
  ('doc-003', 'pengesahan', 'stamp_detection', false, 0.20),
  
  ('doc-004', 'pengesahan', 'signature_detection', true, 0.89),
  ('doc-004', 'pengesahan', 'stamp_detection', true, 0.93),
  ('doc-004', 'cover', 'file_format', true, 1.00),
  
  ('doc-005', 'pengesahan', 'signature_detection', true, 0.96),
  ('doc-005', 'pengesahan', 'stamp_detection', true, 0.91)
ON CONFLICT DO NOTHING;

-- Insert sample bebas pustaka records
INSERT INTO bebas_pustaka (student_id, certificate_number, file_path, issued_by) VALUES
  ('std-002', 'BP-2024-001', '/certificates/BP-2024-001.pdf', 'staff-lib'),
  ('std-005', 'BP-2024-002', '/certificates/BP-2024-002.pdf', 'staff-lib')
ON CONFLICT (certificate_number) DO NOTHING;