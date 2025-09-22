/*
  # SIAGA Database Functions

  1. Helper Functions
    - Function to get user ID from auth
    - Function to check user role
    - Function to generate certificate numbers

  2. Trigger Functions
    - Auto-update timestamps
    - Auto-generate certificate numbers
    - Auto-update student status

  3. Utility Functions
    - File validation functions
    - Auto-check simulation functions
*/

-- Function to get current user ID
CREATE OR REPLACE FUNCTION auth.uid() RETURNS uuid
LANGUAGE sql STABLE
AS $$
  SELECT COALESCE(
    current_setting('request.jwt.claim.sub', true),
    (current_setting('request.jwt.claims', true)::jsonb ->> 'sub')
  )::uuid
$$;

-- Function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON students
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_documents_updated_at BEFORE UPDATE ON documents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to generate certificate numbers
CREATE OR REPLACE FUNCTION generate_certificate_number()
RETURNS TEXT AS $$
DECLARE
    year_part TEXT;
    sequence_num INTEGER;
    cert_number TEXT;
BEGIN
    year_part := EXTRACT(YEAR FROM NOW())::TEXT;
    
    SELECT COALESCE(MAX(CAST(SUBSTRING(certificate_number FROM 'BP-\d{4}-(\d+)') AS INTEGER)), 0) + 1
    INTO sequence_num
    FROM bebas_pustaka
    WHERE certificate_number LIKE 'BP-' || year_part || '-%';
    
    cert_number := 'BP-' || year_part || '-' || LPAD(sequence_num::TEXT, 3, '0');
    
    RETURN cert_number;
END;
$$ LANGUAGE plpgsql;

-- Function to auto-generate certificate number
CREATE OR REPLACE FUNCTION auto_generate_certificate_number()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.certificate_number IS NULL OR NEW.certificate_number = '' THEN
        NEW.certificate_number := generate_certificate_number();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for auto-generating certificate numbers
CREATE TRIGGER trigger_auto_generate_certificate_number
    BEFORE INSERT ON bebas_pustaka
    FOR EACH ROW
    EXECUTE FUNCTION auto_generate_certificate_number();

-- Function to update student bebas pustaka status
CREATE OR REPLACE FUNCTION update_student_bebas_pustaka_status()
RETURNS TRIGGER AS $$
BEGIN
    -- Update student status to completed when bebas pustaka is issued
    UPDATE students 
    SET bebas_pustaka_status = 'completed'
    WHERE id = NEW.student_id;
    
    -- Update document status to completed
    UPDATE documents 
    SET status = 'completed', 
        completed_at = NOW(),
        library_cleared = true
    WHERE student_id = NEW.student_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updating student status
CREATE TRIGGER trigger_update_student_status
    AFTER INSERT ON bebas_pustaka
    FOR EACH ROW
    EXECUTE FUNCTION update_student_bebas_pustaka_status();

-- Function to validate file upload
CREATE OR REPLACE FUNCTION validate_file_upload(
    file_name TEXT,
    file_size INTEGER,
    file_type TEXT,
    student_name TEXT,
    jurusan TEXT
) RETURNS JSONB AS $$
DECLARE
    result JSONB;
    expected_format TEXT;
    is_valid BOOLEAN := true;
    errors TEXT[] := '{}';
BEGIN
    -- Check file size (2MB = 2097152 bytes)
    IF file_size > 2097152 THEN
        is_valid := false;
        errors := array_append(errors, 'File size exceeds 2MB limit');
    END IF;
    
    -- Check file extension
    IF NOT (file_name ILIKE '%.pdf') THEN
        is_valid := false;
        errors := array_append(errors, 'File must be in PDF format');
    END IF;
    
    -- Check file naming convention
    expected_format := file_type || '_' || REPLACE(student_name, ' ', '_') || '_' || jurusan;
    IF NOT (LOWER(file_name) LIKE LOWER(expected_format || '%')) THEN
        is_valid := false;
        errors := array_append(errors, 'File name does not follow naming convention: ' || expected_format || '.pdf');
    END IF;
    
    result := jsonb_build_object(
        'is_valid', is_valid,
        'errors', errors,
        'expected_format', expected_format || '.pdf'
    );
    
    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Function to simulate signature detection
CREATE OR REPLACE FUNCTION simulate_signature_detection(file_name TEXT)
RETURNS JSONB AS $$
DECLARE
    has_signature BOOLEAN;
    has_stamp BOOLEAN;
    confidence_signature NUMERIC(3,2);
    confidence_stamp NUMERIC(3,2);
BEGIN
    -- Simulate signature detection based on file name patterns
    has_signature := (
        LOWER(file_name) LIKE '%signed%' OR 
        LOWER(file_name) LIKE '%ttd%' OR 
        LOWER(file_name) LIKE '%signature%' OR
        random() > 0.3
    );
    
    -- Simulate stamp detection
    has_stamp := (
        LOWER(file_name) LIKE '%stamp%' OR 
        LOWER(file_name) LIKE '%stempel%' OR 
        LOWER(file_name) LIKE '%cap%' OR
        random() > 0.4
    );
    
    -- Generate confidence scores
    confidence_signature := CASE 
        WHEN has_signature THEN 0.75 + (random() * 0.25)
        ELSE 0.10 + (random() * 0.30)
    END;
    
    confidence_stamp := CASE 
        WHEN has_stamp THEN 0.70 + (random() * 0.30)
        ELSE 0.05 + (random() * 0.35)
    END;
    
    RETURN jsonb_build_object(
        'signature_detected', has_signature,
        'stamp_detected', has_stamp,
        'signature_confidence', confidence_signature,
        'stamp_confidence', confidence_stamp
    );
END;
$$ LANGUAGE plpgsql;

-- Function to get document completion status
CREATE OR REPLACE FUNCTION get_document_completion_status(doc_id UUID)
RETURNS JSONB AS $$
DECLARE
    required_files TEXT[] := ARRAY['cover', 'pengesahan'];
    optional_files TEXT[] := ARRAY['kti_lengkap', 'bab1', 'bab2', 'bab3', 'bab4', 'bab5', 'lampiran'];
    uploaded_files TEXT[];
    has_kti_or_babs BOOLEAN;
    is_complete BOOLEAN;
    missing_files TEXT[];
BEGIN
    -- Get uploaded file types
    SELECT array_agg(file_type) INTO uploaded_files
    FROM document_files 
    WHERE document_id = doc_id;
    
    -- Check if has KTI lengkap OR all BABs
    has_kti_or_babs := (
        'kti_lengkap' = ANY(uploaded_files) OR 
        (
            'bab1' = ANY(uploaded_files) AND
            'bab2' = ANY(uploaded_files) AND
            'bab3' = ANY(uploaded_files) AND
            'bab4' = ANY(uploaded_files) AND
            'bab5' = ANY(uploaded_files)
        )
    );
    
    -- Check completion
    is_complete := (
        'cover' = ANY(uploaded_files) AND
        'pengesahan' = ANY(uploaded_files) AND
        has_kti_or_babs
    );
    
    -- Find missing required files
    SELECT array_agg(file_type) INTO missing_files
    FROM unnest(required_files) AS file_type
    WHERE file_type != ALL(COALESCE(uploaded_files, '{}'));
    
    IF NOT has_kti_or_babs THEN
        missing_files := array_append(missing_files, 'kti_lengkap OR bab1-bab5');
    END IF;
    
    RETURN jsonb_build_object(
        'is_complete', is_complete,
        'uploaded_files', COALESCE(uploaded_files, '{}'),
        'missing_files', COALESCE(missing_files, '{}'),
        'has_kti_or_babs', has_kti_or_babs
    );
END;
$$ LANGUAGE plpgsql;