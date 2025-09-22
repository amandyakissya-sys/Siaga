# SIAGA Database Documentation

## Overview
Database untuk Sistem Informasi Arsip dengan Auto-Checking (SIAGA) - sistem manajemen repository KTI mahasiswa Poltekkes Maluku.

## Database Structure

### Core Tables

#### 1. users
Menyimpan data semua pengguna sistem (admin, mahasiswa, staf perpustakaan, staf adak)
- **Primary Key**: id (uuid)
- **Unique**: email
- **Fields**: name, email, password_hash, role, nim, jurusan, is_active
- **Roles**: admin, mahasiswa, staf_perpustakaan, staf_adak

#### 2. students
Data mahasiswa yang akan yudisium
- **Primary Key**: id (uuid)
- **Foreign Key**: user_id → users(id)
- **Unique**: nim
- **Fields**: name, nim, jurusan, email, bebas_pustaka_status

#### 3. documents
Data dokumen KTI yang diupload mahasiswa
- **Primary Key**: id (uuid)
- **Foreign Key**: student_id → students(id)
- **Fields**: status, auto_check_passed, signature_detected, stamp_detected, library_cleared
- **Status Values**: incomplete, pending_verification, verified, payment_pending, payment_verified, completed

#### 4. document_files
File-file dokumen yang diupload
- **Primary Key**: id (uuid)
- **Foreign Key**: document_id → documents(id)
- **File Types**: cover, kti_lengkap, bab1-bab5, lampiran, pengesahan, payment_proof, bebas_pustaka
- **Fields**: file_name, file_path, file_size, mime_type

### Supporting Tables

#### 5. verification_logs
Log verifikasi dokumen oleh staf perpustakaan
- **Primary Key**: id (uuid)
- **Foreign Keys**: document_id → documents(id), verifier_id → users(id)
- **Actions**: approved, rejected, pending

#### 6. payment_records
Record pembayaran bebas pustaka
- **Primary Key**: id (uuid)
- **Foreign Keys**: student_id → students(id), verified_by → users(id)
- **Fields**: amount, payment_method, payment_proof_file, status

#### 7. auto_check_results
Hasil auto-checking sistem
- **Primary Key**: id (uuid)
- **Foreign Key**: document_id → documents(id)
- **Check Types**: file_format, file_size, file_naming, signature_detection, stamp_detection
- **Fields**: result, confidence_score, error_message

#### 8. bebas_pustaka
Data bebas pustaka yang sudah diterbitkan
- **Primary Key**: id (uuid)
- **Foreign Keys**: student_id → students(id), issued_by → users(id)
- **Unique**: certificate_number
- **Fields**: file_path, issued_at, is_active

#### 9. system_settings
Pengaturan sistem
- **Primary Key**: id (uuid)
- **Unique**: setting_key
- **Fields**: setting_value, description, updated_by

## Security Features

### Row Level Security (RLS)
Semua tabel menggunakan RLS untuk memastikan:
- Mahasiswa hanya dapat mengakses data mereka sendiri
- Staf dapat mengakses data sesuai dengan role mereka
- Admin memiliki akses penuh

### Access Policies
- **Students**: Read/write own data only
- **Staff Perpustakaan**: Read all documents, verify documents, upload bebas pustaka
- **Staff Adak**: Read completed documents and student data
- **Admin**: Full access to student management

## Database Functions

### Helper Functions
- `auth.uid()` - Get current authenticated user ID
- `update_updated_at_column()` - Auto-update timestamps
- `generate_certificate_number()` - Generate unique certificate numbers

### Validation Functions
- `validate_file_upload()` - Validate file uploads (size, format, naming)
- `simulate_signature_detection()` - Simulate signature/stamp detection
- `get_document_completion_status()` - Check document completion

### Trigger Functions
- Auto-update timestamps on record changes
- Auto-generate certificate numbers for bebas pustaka
- Auto-update student status when bebas pustaka is issued

## Indexes
Optimasi performa dengan index pada:
- users(email, role)
- students(nim, jurusan, user_id)
- documents(student_id, status)
- document_files(document_id, file_type)
- verification_logs(document_id)
- payment_records(student_id)
- bebas_pustaka(student_id)

## Default Settings
- max_file_size_mb: 2
- allowed_file_types: pdf
- whatsapp_number: 082199015576
- auto_check_enabled: true
- signature_detection_enabled: true
- stamp_detection_enabled: true

## Sample Data
Database includes sample data for testing:
- 1 Admin user
- 5 Mahasiswa users (different jurusan)
- 1 Staff Perpustakaan user
- 1 Staff Adak user
- Sample documents in various stages
- Sample verification logs and payment records

## Installation

### Using Supabase
1. Create a new Supabase project
2. Run the migration files in order:
   ```sql
   -- 1. Create tables and policies
   \i supabase/migrations/create_siaga_database.sql
   
   -- 2. Create functions and triggers
   \i supabase/migrations/create_functions.sql
   
   -- 3. Insert sample data
   \i supabase/migrations/insert_sample_data.sql
   ```

### Environment Variables
Create a `.env` file with:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Usage
1. Run the migration files to create tables and policies
2. Insert sample data for testing
3. Configure your application to connect to Supabase
4. Use the provided RLS policies for secure access

## File Storage
Document files are stored in Supabase Storage with paths stored in the database:
- `/uploads/{document_id}/{file_type}.pdf`
- `/certificates/{bebas_pustaka_id}.pdf`
- `/payments/{payment_id}.pdf`

## API Integration

### Authentication
```javascript
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY
)
```

### Example Queries
```javascript
// Get student documents
const { data: documents } = await supabase
  .from('documents')
  .select(`
    *,
    student:students(*),
    document_files(*)
  `)
  .eq('student_id', studentId)

// Upload file validation
const { data: validation } = await supabase
  .rpc('validate_file_upload', {
    file_name: 'Cover_Ahmad_Rizki_keperawatan.pdf',
    file_size: 1024000,
    file_type: 'cover',
    student_name: 'Ahmad Rizki',
    jurusan: 'keperawatan'
  })
```

## Backup Strategy
- Automated daily backups via Supabase
- Point-in-time recovery capability
- File storage backups for uploaded documents
- Disaster recovery procedures documented

## Performance Optimization
- Proper indexing on frequently queried columns
- RLS policies optimized for performance
- Connection pooling for high concurrency
- Query optimization for complex joins

## Monitoring
- Real-time database metrics via Supabase dashboard
- Query performance monitoring
- Storage usage tracking
- User activity logging