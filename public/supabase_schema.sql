-- ============================================================================
-- BT ve Yazılım Dersi Öğretmeninin Günlüğü - Supabase Veritabanı Şeması (3NF)
-- Supabase Dashboard > SQL Editor bölümüne yapıştırıp "Run" butonuna tıklayın.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- 1. KULLANICILAR (Tek yönetici: burak / 123456 + Kayıt olan öğrenciler)
CREATE TABLE IF NOT EXISTS public.app_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL UNIQUE,
  display_username TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'student')) DEFAULT 'student',
  total_active_seconds INTEGER NOT NULL DEFAULT 0,
  last_login_at TIMESTAMPTZ,
  last_seen_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Sistemde yalnızca 1 adet yönetici (öğretmen) hesabı olmasını veritabanı düzeyinde garanti eder
CREATE UNIQUE INDEX IF NOT EXISTS uq_app_users_single_admin
  ON public.app_users (role)
  WHERE role = 'admin';

-- 2. OTURUMLAR (Sunucu doğrulamalı oturum belirteçleri)
CREATE TABLE IF NOT EXISTS public.user_sessions (
  token TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON public.user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_expires_at ON public.user_sessions(expires_at);

-- 3. DOSYA EKLERİ (Mesaj ve ödev dosyaları - RLS + yetki kontrollü indirme)
CREATE TABLE IF NOT EXISTS public.file_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  scope TEXT NOT NULL CHECK (scope IN ('message', 'assignment_prompt', 'assignment_submission')),
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL DEFAULT 'application/octet-stream',
  size_bytes INTEGER NOT NULL CHECK (size_bytes >= 0 AND size_bytes <= 5242880),
  content_base64 TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_file_attachments_owner_id ON public.file_attachments(owner_id);

-- 4. MESAJLAR (Öğrenci <-> Öğretmen ve Öğrenci <-> Öğrenci)
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  recipient_id UUID NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  body TEXT NOT NULL DEFAULT '',
  attachment_id UUID REFERENCES public.file_attachments(id) ON DELETE SET NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_sender_created ON public.messages(sender_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_recipient_created ON public.messages(recipient_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_attachment_id ON public.messages(attachment_id);

-- 5. ÖDEVLER (Öğretmen tarafından dosya/metin ve isteğe bağlı son tarih ile oluşturulur)
CREATE TABLE IF NOT EXISTS public.assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_by UUID NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  attachment_id UUID REFERENCES public.file_attachments(id) ON DELETE SET NULL,
  due_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_assignments_created_at ON public.assignments(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_assignments_due_at ON public.assignments(due_at);

-- 6. ÖDEV TESLİMLERİ VE NOTLANDIRMA
CREATE TABLE IF NOT EXISTS public.assignment_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  answer_text TEXT NOT NULL DEFAULT '',
  attachment_id UUID REFERENCES public.file_attachments(id) ON DELETE SET NULL,
  grade NUMERIC(5,2) CHECK (grade IS NULL OR (grade >= 0 AND grade <= 100)),
  teacher_feedback TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  graded_at TIMESTAMPTZ,
  UNIQUE (assignment_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_submissions_assignment_id ON public.assignment_submissions(assignment_id);
CREATE INDEX IF NOT EXISTS idx_submissions_student_id ON public.assignment_submissions(student_id);

-- 7. ÖĞRENCİ ETKİNLİK / TIKLAMA GÜNLÜKLERİ
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN ('login', 'logout', 'page_view', 'click', 'message_sent', 'assignment_submit')),
  target_path TEXT NOT NULL DEFAULT '',
  target_label TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_user_created ON public.activity_logs(user_id, created_at DESC);

-- 8. SİTE İÇERİK DURUMU (Öğretmen yönetim panelindeki tüm düzenlemeler)
CREATE TABLE IF NOT EXISTS public.site_state (
  id TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by UUID REFERENCES public.app_users(id) ON DELETE SET NULL
);

-- ============================================================================
-- TEK YÖNETİCİ HESABINI TOHUMLA (Kullanıcı adı: burak / Şifre: 123456)
-- Şifre bcrypt ile özetlenerek saklanır.
-- ============================================================================
INSERT INTO public.app_users (username, display_username, password_hash, role)
VALUES ('burak', 'burak', extensions.crypt('123456', extensions.gen_salt('bf')), 'admin')
ON CONFLICT (username) DO NOTHING;

-- ============================================================================
-- RLS ETKİNLEŞTİRME VE DOĞRUDAN TABLO ERİŞİMİNİ KAPATMA
-- Tüm işlemler yetki doğrulamalı SECURITY DEFINER RPC fonksiyonları üzerinden yapılır.
-- ============================================================================
ALTER TABLE public.app_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.file_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignment_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_state ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.app_users FROM anon, authenticated;
REVOKE ALL ON TABLE public.user_sessions FROM anon, authenticated;
REVOKE ALL ON TABLE public.file_attachments FROM anon, authenticated;
REVOKE ALL ON TABLE public.messages FROM anon, authenticated;
REVOKE ALL ON TABLE public.assignments FROM anon, authenticated;
REVOKE ALL ON TABLE public.assignment_submissions FROM anon, authenticated;
REVOKE ALL ON TABLE public.activity_logs FROM anon, authenticated;
REVOKE ALL ON TABLE public.site_state FROM anon, authenticated;

-- ============================================================================
-- DAHİLİ YARDIMCI FONKSİYONLAR (Dışarıdan doğrudan çağrılamaz)
-- ============================================================================
CREATE OR REPLACE FUNCTION public._get_session_user(p_token TEXT)
RETURNS public.app_users
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.app_users;
BEGIN
  IF p_token IS NULL OR btrim(p_token) = '' THEN
    RETURN NULL;
  END IF;

  SELECT u.*
  INTO v_user
  FROM public.user_sessions s
  JOIN public.app_users u ON u.id = s.user_id
  WHERE s.token = p_token
    AND s.expires_at > NOW();

  RETURN v_user;
END;
$$;

REVOKE ALL ON FUNCTION public._get_session_user(TEXT) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public._is_safe_filename(p_file_name TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v_lower TEXT;
BEGIN
  IF p_file_name IS NULL OR btrim(p_file_name) = '' THEN
    RETURN FALSE;
  END IF;
  IF length(p_file_name) > 180 THEN
    RETURN FALSE;
  END IF;
  v_lower := lower(p_file_name);
  IF v_lower ~ '\.(exe|bat|cmd|sh|bash|ps1|vbs|msi|dll|js|mjs|cjs|htm|html|svg|php|jar|com|scr)$' THEN
    RETURN FALSE;
  END IF;
  RETURN TRUE;
END;
$$;

REVOKE ALL ON FUNCTION public._is_safe_filename(TEXT) FROM PUBLIC, anon, authenticated;

-- ============================================================================
-- 1) KİMLİK DOĞRULAMA (Kayıt, Giriş, Çıkış, Oturum Kontrolü)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.rpc_register_student(
  p_username TEXT,
  p_password TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_display TEXT;
  v_username TEXT;
BEGIN
  v_display := btrim(COALESCE(p_username, ''));
  v_username := lower(v_display);

  IF length(v_username) < 3 OR length(v_username) > 32 THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Kullanıcı adı 3 ile 32 karakter arasında olmalıdır.');
  END IF;

  IF v_username !~ '^[a-z0-9çğıöşü._-]+$' THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Kullanıcı adı sadece harf, rakam ve . _ - karakterlerini içerebilir.');
  END IF;

  IF length(COALESCE(p_password, '')) < 4 THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Parola en az 4 karakter olmalıdır.');
  END IF;

  IF EXISTS (SELECT 1 FROM public.app_users WHERE username = v_username) THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Bu kullanıcı adı zaten alınmış. Farklı bir kullanıcı adı deneyin.');
  END IF;

  INSERT INTO public.app_users (username, display_username, password_hash, role)
  VALUES (v_username, v_display, extensions.crypt(p_password, extensions.gen_salt('bf')), 'student');

  RETURN jsonb_build_object('ok', TRUE, 'message', 'Kayıt başarılı! Şimdi kullanıcı adı ve parolanızla giriş yapabilirsiniz.');
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_login(
  p_username TEXT,
  p_password TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_username TEXT;
  v_user public.app_users;
  v_token TEXT;
BEGIN
  v_username := lower(btrim(COALESCE(p_username, '')));
  IF v_username = '' OR COALESCE(p_password, '') = '' THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Lütfen kullanıcı adı ve parola girin.');
  END IF;

  SELECT * INTO v_user
  FROM public.app_users
  WHERE username = v_username;

  IF v_user.id IS NULL OR v_user.password_hash <> extensions.crypt(p_password, v_user.password_hash) THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Kullanıcı adı veya parola hatalı.');
  END IF;

  -- Süresi dolmuş eski oturumları temizle
  DELETE FROM public.user_sessions WHERE expires_at < NOW();

  v_token := encode(extensions.gen_random_bytes(32), 'hex');
  INSERT INTO public.user_sessions (token, user_id, expires_at)
  VALUES (v_token, v_user.id, NOW() + INTERVAL '24 hours');

  UPDATE public.app_users
  SET last_login_at = NOW(), last_seen_at = NOW()
  WHERE id = v_user.id;

  INSERT INTO public.activity_logs (user_id, event_type, target_path, target_label)
  VALUES (v_user.id, 'login', '/giris', 'Sisteme giriş yapıldı');

  RETURN jsonb_build_object(
    'ok', TRUE,
    'token', v_token,
    'user', jsonb_build_object(
      'id', v_user.id,
      'username', v_user.display_username,
      'role', v_user.role
    )
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_logout(p_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.app_users;
BEGIN
  v_user := public._get_session_user(p_token);
  IF v_user.id IS NOT NULL THEN
    INSERT INTO public.activity_logs (user_id, event_type, target_path, target_label)
    VALUES (v_user.id, 'logout', '/', 'Sistemden çıkış yapıldı');
  END IF;
  DELETE FROM public.user_sessions WHERE token = p_token;
  RETURN jsonb_build_object('ok', TRUE);
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_me(p_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.app_users;
BEGIN
  v_user := public._get_session_user(p_token);
  IF v_user.id IS NULL THEN
    RETURN jsonb_build_object('ok', FALSE);
  END IF;
  RETURN jsonb_build_object(
    'ok', TRUE,
    'user', jsonb_build_object(
      'id', v_user.id,
      'username', v_user.display_username,
      'role', v_user.role
    )
  );
END;
$$;

-- ============================================================================
-- 2) SİTE İÇERİK DURUMU (Öğretmen düzenler, herkes görüntüler)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.rpc_get_site_state()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_row public.site_state;
BEGIN
  SELECT * INTO v_row FROM public.site_state WHERE id = 'main';
  IF v_row.id IS NULL THEN
    RETURN jsonb_build_object('ok', TRUE, 'payload', NULL, 'updatedAt', NULL);
  END IF;
  RETURN jsonb_build_object('ok', TRUE, 'payload', v_row.payload, 'updatedAt', v_row.updated_at);
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_save_site_state(
  p_token TEXT,
  p_payload JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.app_users;
BEGIN
  v_user := public._get_session_user(p_token);
  IF v_user.id IS NULL OR v_user.role <> 'admin' THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Bu işlem için öğretmen (yönetici) yetkisi gereklidir.');
  END IF;

  INSERT INTO public.site_state (id, payload, updated_at, updated_by)
  VALUES ('main', p_payload, NOW(), v_user.id)
  ON CONFLICT (id) DO UPDATE
  SET payload = EXCLUDED.payload,
      updated_at = NOW(),
      updated_by = v_user.id;

  RETURN jsonb_build_object('ok', TRUE, 'updatedAt', NOW());
END;
$$;

-- ============================================================================
-- 3) ÖĞRENCİ ETKİNLİK TAKİBİ VE AKTİF SÜRE
-- ============================================================================
CREATE OR REPLACE FUNCTION public.rpc_log_activity(
  p_token TEXT,
  p_event_type TEXT,
  p_target_path TEXT,
  p_target_label TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.app_users;
BEGIN
  v_user := public._get_session_user(p_token);
  IF v_user.id IS NULL THEN
    RETURN jsonb_build_object('ok', FALSE);
  END IF;

  IF p_event_type NOT IN ('login', 'logout', 'page_view', 'click', 'message_sent', 'assignment_submit') THEN
    RETURN jsonb_build_object('ok', FALSE);
  END IF;

  INSERT INTO public.activity_logs (user_id, event_type, target_path, target_label)
  VALUES (
    v_user.id,
    p_event_type,
    left(COALESCE(p_target_path, ''), 240),
    left(COALESCE(p_target_label, ''), 240)
  );

  UPDATE public.app_users SET last_seen_at = NOW() WHERE id = v_user.id;
  RETURN jsonb_build_object('ok', TRUE);
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_ping_activity(
  p_token TEXT,
  p_seconds INTEGER
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.app_users;
  v_inc INTEGER;
BEGIN
  v_user := public._get_session_user(p_token);
  IF v_user.id IS NULL THEN
    RETURN jsonb_build_object('ok', FALSE);
  END IF;

  v_inc := GREATEST(1, LEAST(COALESCE(p_seconds, 30), 120));

  UPDATE public.app_users
  SET total_active_seconds = total_active_seconds + v_inc,
      last_seen_at = NOW()
  WHERE id = v_user.id;

  RETURN jsonb_build_object('ok', TRUE);
END;
$$;

-- ============================================================================
-- 4) MESAJLAŞMA (Öğrenci <-> Öğretmen, Öğrenci <-> Öğrenci kullanıcı adı ile)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.rpc_send_message(
  p_token TEXT,
  p_recipient_username TEXT,
  p_body TEXT,
  p_file_name TEXT DEFAULT NULL,
  p_mime_type TEXT DEFAULT NULL,
  p_size_bytes INTEGER DEFAULT NULL,
  p_content_base64 TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.app_users;
  v_recipient public.app_users;
  v_body TEXT;
  v_attachment_id UUID := NULL;
  v_msg_id UUID;
BEGIN
  v_user := public._get_session_user(p_token);
  IF v_user.id IS NULL THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Mesaj göndermek için giriş yapmalısınız.');
  END IF;

  v_body := btrim(COALESCE(p_body, ''));
  IF v_body = '' AND (p_content_base64 IS NULL OR p_content_base64 = '') THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Mesaj metni veya dosya eklemelisiniz.');
  END IF;

  SELECT * INTO v_recipient
  FROM public.app_users
  WHERE username = lower(btrim(COALESCE(p_recipient_username, '')));

  IF v_recipient.id IS NULL THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Bu kullanıcı adına sahip kayıtlı bir kullanıcı bulunamadı.');
  END IF;

  IF v_recipient.id = v_user.id THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Kendinize mesaj gönderemezsiniz.');
  END IF;

  IF p_content_base64 IS NOT NULL AND p_content_base64 <> '' THEN
    IF NOT public._is_safe_filename(p_file_name) THEN
      RETURN jsonb_build_object('ok', FALSE, 'message', 'Güvenlik nedeniyle bu dosya türü desteklenmiyor.');
    END IF;
    IF COALESCE(p_size_bytes, 0) > 5242880 OR octet_length(p_content_base64) > 7200000 THEN
      RETURN jsonb_build_object('ok', FALSE, 'message', 'Dosya boyutu en fazla 5 MB olabilir.');
    END IF;

    INSERT INTO public.file_attachments (owner_id, scope, file_name, mime_type, size_bytes, content_base64)
    VALUES (
      v_user.id,
      'message',
      btrim(p_file_name),
      left(COALESCE(NULLIF(btrim(p_mime_type), ''), 'application/octet-stream'), 120),
      GREATEST(0, COALESCE(p_size_bytes, 0)),
      p_content_base64
    )
    RETURNING id INTO v_attachment_id;
  END IF;

  INSERT INTO public.messages (sender_id, recipient_id, body, attachment_id)
  VALUES (v_user.id, v_recipient.id, left(v_body, 4000), v_attachment_id)
  RETURNING id INTO v_msg_id;

  INSERT INTO public.activity_logs (user_id, event_type, target_path, target_label)
  VALUES (
    v_user.id,
    'message_sent',
    '/mesajlar',
    'Mesaj gönderildi -> ' || v_recipient.display_username || CASE WHEN v_attachment_id IS NOT NULL THEN ' (dosyalı)' ELSE '' END
  );

  RETURN jsonb_build_object('ok', TRUE, 'messageId', v_msg_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_get_my_messages(p_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.app_users;
  v_items JSONB;
  v_teacher_username TEXT;
BEGIN
  v_user := public._get_session_user(p_token);
  IF v_user.id IS NULL THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Giriş yapmalısınız.');
  END IF;

  SELECT display_username INTO v_teacher_username
  FROM public.app_users
  WHERE role = 'admin'
  LIMIT 1;

  SELECT COALESCE(jsonb_agg(row_data ORDER BY created_at ASC), '[]'::jsonb)
  INTO v_items
  FROM (
    SELECT
      jsonb_build_object(
        'id', m.id,
        'senderId', m.sender_id,
        'senderUsername', su.display_username,
        'senderRole', su.role,
        'recipientId', m.recipient_id,
        'recipientUsername', ru.display_username,
        'recipientRole', ru.role,
        'body', m.body,
        'isRead', m.is_read,
        'createdAt', m.created_at,
        'attachment', CASE
          WHEN fa.id IS NOT NULL THEN jsonb_build_object(
            'id', fa.id,
            'fileName', fa.file_name,
            'mimeType', fa.mime_type,
            'sizeBytes', fa.size_bytes
          )
          ELSE NULL
        END
      ) AS row_data,
      m.created_at
    FROM public.messages m
    JOIN public.app_users su ON su.id = m.sender_id
    JOIN public.app_users ru ON ru.id = m.recipient_id
    LEFT JOIN public.file_attachments fa ON fa.id = m.attachment_id
    WHERE m.sender_id = v_user.id OR m.recipient_id = v_user.id
  ) sub;

  RETURN jsonb_build_object(
    'ok', TRUE,
    'teacherUsername', COALESCE(v_teacher_username, 'burak'),
    'messages', v_items
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_mark_thread_read(
  p_token TEXT,
  p_other_username TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.app_users;
  v_other public.app_users;
BEGIN
  v_user := public._get_session_user(p_token);
  IF v_user.id IS NULL THEN
    RETURN jsonb_build_object('ok', FALSE);
  END IF;

  SELECT * INTO v_other
  FROM public.app_users
  WHERE username = lower(btrim(COALESCE(p_other_username, '')));

  IF v_other.id IS NULL THEN
    RETURN jsonb_build_object('ok', FALSE);
  END IF;

  UPDATE public.messages
  SET is_read = TRUE
  WHERE sender_id = v_other.id
    AND recipient_id = v_user.id
    AND is_read = FALSE;

  RETURN jsonb_build_object('ok', TRUE);
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_admin_get_all_messages(p_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.app_users;
  v_items JSONB;
BEGIN
  v_user := public._get_session_user(p_token);
  IF v_user.id IS NULL OR v_user.role <> 'admin' THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Bu alan yalnızca öğretmene açıktır.');
  END IF;

  SELECT COALESCE(jsonb_agg(row_data ORDER BY created_at DESC), '[]'::jsonb)
  INTO v_items
  FROM (
    SELECT
      jsonb_build_object(
        'id', m.id,
        'senderId', m.sender_id,
        'senderUsername', su.display_username,
        'senderRole', su.role,
        'recipientId', m.recipient_id,
        'recipientUsername', ru.display_username,
        'recipientRole', ru.role,
        'body', m.body,
        'isRead', m.is_read,
        'createdAt', m.created_at,
        'attachment', CASE
          WHEN fa.id IS NOT NULL THEN jsonb_build_object(
            'id', fa.id,
            'fileName', fa.file_name,
            'mimeType', fa.mime_type,
            'sizeBytes', fa.size_bytes
          )
          ELSE NULL
        END
      ) AS row_data,
      m.created_at
    FROM public.messages m
    JOIN public.app_users su ON su.id = m.sender_id
    JOIN public.app_users ru ON ru.id = m.recipient_id
    LEFT JOIN public.file_attachments fa ON fa.id = m.attachment_id
  ) sub;

  RETURN jsonb_build_object('ok', TRUE, 'messages', v_items);
END;
$$;

-- ============================================================================
-- 5) YETKİ KONTROLLÜ DOSYA İNDİRME
-- ============================================================================
CREATE OR REPLACE FUNCTION public.rpc_download_attachment(
  p_token TEXT,
  p_attachment_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.app_users;
  v_file public.file_attachments;
  v_allowed BOOLEAN := FALSE;
BEGIN
  v_user := public._get_session_user(p_token);
  IF v_user.id IS NULL THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Dosyayı indirmek için giriş yapmalısınız.');
  END IF;

  SELECT * INTO v_file FROM public.file_attachments WHERE id = p_attachment_id;
  IF v_file.id IS NULL THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Dosya bulunamadı.');
  END IF;

  IF v_user.role = 'admin' THEN
    v_allowed := TRUE;
  ELSIF v_file.scope = 'assignment_prompt' THEN
    v_allowed := TRUE;
  ELSIF v_file.scope = 'assignment_submission' AND v_file.owner_id = v_user.id THEN
    v_allowed := TRUE;
  ELSIF v_file.scope = 'message' THEN
    SELECT EXISTS (
      SELECT 1 FROM public.messages m
      WHERE m.attachment_id = v_file.id
        AND (m.sender_id = v_user.id OR m.recipient_id = v_user.id)
    ) INTO v_allowed;
  END IF;

  IF NOT v_allowed THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Bu dosyaya erişim yetkiniz yok.');
  END IF;

  RETURN jsonb_build_object(
    'ok', TRUE,
    'file', jsonb_build_object(
      'id', v_file.id,
      'fileName', v_file.file_name,
      'mimeType', v_file.mime_type,
      'sizeBytes', v_file.size_bytes,
      'contentBase64', v_file.content_base64
    )
  );
END;
$$;

-- ============================================================================
-- 6) ÖDEVLER, TESLİMLER VE NOTLANDIRMA
-- ============================================================================
CREATE OR REPLACE FUNCTION public.rpc_admin_create_assignment(
  p_token TEXT,
  p_title TEXT,
  p_description TEXT,
  p_due_at TIMESTAMPTZ DEFAULT NULL,
  p_file_name TEXT DEFAULT NULL,
  p_mime_type TEXT DEFAULT NULL,
  p_size_bytes INTEGER DEFAULT NULL,
  p_content_base64 TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.app_users;
  v_title TEXT;
  v_attachment_id UUID := NULL;
  v_assignment_id UUID;
BEGIN
  v_user := public._get_session_user(p_token);
  IF v_user.id IS NULL OR v_user.role <> 'admin' THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Ödev oluşturmak için öğretmen yetkisi gereklidir.');
  END IF;

  v_title := btrim(COALESCE(p_title, ''));
  IF v_title = '' THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Ödev başlığı boş bırakılamaz.');
  END IF;

  IF p_content_base64 IS NOT NULL AND p_content_base64 <> '' THEN
    IF NOT public._is_safe_filename(p_file_name) THEN
      RETURN jsonb_build_object('ok', FALSE, 'message', 'Güvenlik nedeniyle bu dosya türü desteklenmiyor.');
    END IF;
    IF COALESCE(p_size_bytes, 0) > 5242880 OR octet_length(p_content_base64) > 7200000 THEN
      RETURN jsonb_build_object('ok', FALSE, 'message', 'Dosya boyutu en fazla 5 MB olabilir.');
    END IF;

    INSERT INTO public.file_attachments (owner_id, scope, file_name, mime_type, size_bytes, content_base64)
    VALUES (
      v_user.id,
      'assignment_prompt',
      btrim(p_file_name),
      left(COALESCE(NULLIF(btrim(p_mime_type), ''), 'application/octet-stream'), 120),
      GREATEST(0, COALESCE(p_size_bytes, 0)),
      p_content_base64
    )
    RETURNING id INTO v_attachment_id;
  END IF;

  INSERT INTO public.assignments (created_by, title, description, attachment_id, due_at, is_active)
  VALUES (v_user.id, left(v_title, 200), left(COALESCE(p_description, ''), 5000), v_attachment_id, p_due_at, TRUE)
  RETURNING id INTO v_assignment_id;

  RETURN jsonb_build_object('ok', TRUE, 'assignmentId', v_assignment_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_admin_update_assignment(
  p_token TEXT,
  p_assignment_id UUID,
  p_title TEXT,
  p_description TEXT,
  p_due_at TIMESTAMPTZ,
  p_is_active BOOLEAN
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.app_users;
BEGIN
  v_user := public._get_session_user(p_token);
  IF v_user.id IS NULL OR v_user.role <> 'admin' THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Bu işlem için öğretmen yetkisi gereklidir.');
  END IF;

  UPDATE public.assignments
  SET title = left(btrim(COALESCE(p_title, title)), 200),
      description = left(COALESCE(p_description, description), 5000),
      due_at = p_due_at,
      is_active = COALESCE(p_is_active, is_active)
  WHERE id = p_assignment_id;

  RETURN jsonb_build_object('ok', TRUE);
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_admin_delete_assignment(
  p_token TEXT,
  p_assignment_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.app_users;
BEGIN
  v_user := public._get_session_user(p_token);
  IF v_user.id IS NULL OR v_user.role <> 'admin' THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Bu işlem için öğretmen yetkisi gereklidir.');
  END IF;

  DELETE FROM public.assignments WHERE id = p_assignment_id;
  RETURN jsonb_build_object('ok', TRUE);
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_get_assignments(p_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.app_users;
  v_items JSONB;
BEGIN
  v_user := public._get_session_user(p_token);
  IF v_user.id IS NULL THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Ödevleri görmek için giriş yapmalısınız.');
  END IF;

  SELECT COALESCE(jsonb_agg(row_data ORDER BY created_at DESC), '[]'::jsonb)
  INTO v_items
  FROM (
    SELECT
      jsonb_build_object(
        'id', a.id,
        'title', a.title,
        'description', a.description,
        'dueAt', a.due_at,
        'isActive', a.is_active,
        'isExpired', (a.due_at IS NOT NULL AND NOW() > a.due_at),
        'effectiveActive', (a.is_active AND (a.due_at IS NULL OR NOW() <= a.due_at)),
        'createdAt', a.created_at,
        'attachment', CASE
          WHEN fa.id IS NOT NULL THEN jsonb_build_object(
            'id', fa.id,
            'fileName', fa.file_name,
            'mimeType', fa.mime_type,
            'sizeBytes', fa.size_bytes
          )
          ELSE NULL
        END,
        'submissionCount', CASE WHEN v_user.role = 'admin' THEN (
          SELECT COUNT(*)::INTEGER FROM public.assignment_submissions s WHERE s.assignment_id = a.id
        ) ELSE NULL END,
        'gradedCount', CASE WHEN v_user.role = 'admin' THEN (
          SELECT COUNT(*)::INTEGER FROM public.assignment_submissions s WHERE s.assignment_id = a.id AND s.grade IS NOT NULL
        ) ELSE NULL END,
        'mySubmission', CASE WHEN v_user.role = 'student' THEN (
          SELECT jsonb_build_object(
            'id', s.id,
            'answerText', s.answer_text,
            'grade', s.grade,
            'teacherFeedback', s.teacher_feedback,
            'submittedAt', s.submitted_at,
            'gradedAt', s.graded_at,
            'attachment', CASE
              WHEN sfa.id IS NOT NULL THEN jsonb_build_object(
                'id', sfa.id,
                'fileName', sfa.file_name,
                'mimeType', sfa.mime_type,
                'sizeBytes', sfa.size_bytes
              )
              ELSE NULL
            END
          )
          FROM public.assignment_submissions s
          LEFT JOIN public.file_attachments sfa ON sfa.id = s.attachment_id
          WHERE s.assignment_id = a.id AND s.student_id = v_user.id
          LIMIT 1
        ) ELSE NULL END
      ) AS row_data,
      a.created_at
    FROM public.assignments a
    LEFT JOIN public.file_attachments fa ON fa.id = a.attachment_id
  ) sub;

  RETURN jsonb_build_object('ok', TRUE, 'assignments', v_items, 'serverNow', NOW());
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_submit_assignment(
  p_token TEXT,
  p_assignment_id UUID,
  p_answer_text TEXT,
  p_file_name TEXT DEFAULT NULL,
  p_mime_type TEXT DEFAULT NULL,
  p_size_bytes INTEGER DEFAULT NULL,
  p_content_base64 TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.app_users;
  v_assignment public.assignments;
  v_existing public.assignment_submissions;
  v_attachment_id UUID := NULL;
  v_answer TEXT;
BEGIN
  v_user := public._get_session_user(p_token);
  IF v_user.id IS NULL OR v_user.role <> 'student' THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Ödev teslimi için öğrenci hesabıyla giriş yapmalısınız.');
  END IF;

  SELECT * INTO v_assignment FROM public.assignments WHERE id = p_assignment_id;
  IF v_assignment.id IS NULL THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Ödev bulunamadı.');
  END IF;

  IF NOT v_assignment.is_active OR (v_assignment.due_at IS NOT NULL AND NOW() > v_assignment.due_at) THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Bu ödevin süresi dolduğu için pasif durumdadır.');
  END IF;

  SELECT * INTO v_existing
  FROM public.assignment_submissions
  WHERE assignment_id = p_assignment_id AND student_id = v_user.id;

  IF v_existing.id IS NOT NULL AND v_existing.grade IS NOT NULL THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Bu ödeviniz öğretmen tarafından notlandırıldığı için değiştirilemez.');
  END IF;

  v_answer := btrim(COALESCE(p_answer_text, ''));
  IF v_answer = '' AND (p_content_base64 IS NULL OR p_content_base64 = '') AND v_existing.attachment_id IS NULL THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Lütfen metin cevabı yazın veya bir dosya yükleyin.');
  END IF;

  IF p_content_base64 IS NOT NULL AND p_content_base64 <> '' THEN
    IF NOT public._is_safe_filename(p_file_name) THEN
      RETURN jsonb_build_object('ok', FALSE, 'message', 'Güvenlik nedeniyle bu dosya türü desteklenmiyor.');
    END IF;
    IF COALESCE(p_size_bytes, 0) > 5242880 OR octet_length(p_content_base64) > 7200000 THEN
      RETURN jsonb_build_object('ok', FALSE, 'message', 'Dosya boyutu en fazla 5 MB olabilir.');
    END IF;

    INSERT INTO public.file_attachments (owner_id, scope, file_name, mime_type, size_bytes, content_base64)
    VALUES (
      v_user.id,
      'assignment_submission',
      btrim(p_file_name),
      left(COALESCE(NULLIF(btrim(p_mime_type), ''), 'application/octet-stream'), 120),
      GREATEST(0, COALESCE(p_size_bytes, 0)),
      p_content_base64
    )
    RETURNING id INTO v_attachment_id;
  ELSE
    v_attachment_id := v_existing.attachment_id;
  END IF;

  INSERT INTO public.assignment_submissions (assignment_id, student_id, answer_text, attachment_id, submitted_at)
  VALUES (p_assignment_id, v_user.id, left(v_answer, 5000), v_attachment_id, NOW())
  ON CONFLICT (assignment_id, student_id) DO UPDATE
  SET answer_text = EXCLUDED.answer_text,
      attachment_id = EXCLUDED.attachment_id,
      submitted_at = NOW();

  INSERT INTO public.activity_logs (user_id, event_type, target_path, target_label)
  VALUES (v_user.id, 'assignment_submit', '/odevler', 'Ödev teslim edildi: ' || left(v_assignment.title, 120));

  RETURN jsonb_build_object('ok', TRUE, 'message', 'Ödeviniz başarıyla gönderildi.');
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_admin_get_submissions(
  p_token TEXT,
  p_assignment_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.app_users;
  v_items JSONB;
BEGIN
  v_user := public._get_session_user(p_token);
  IF v_user.id IS NULL OR v_user.role <> 'admin' THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Bu alan yalnızca öğretmene açıktır.');
  END IF;

  SELECT COALESCE(jsonb_agg(row_data ORDER BY submitted_at DESC), '[]'::jsonb)
  INTO v_items
  FROM (
    SELECT
      jsonb_build_object(
        'id', s.id,
        'assignmentId', s.assignment_id,
        'studentId', s.student_id,
        'studentUsername', u.display_username,
        'answerText', s.answer_text,
        'grade', s.grade,
        'teacherFeedback', s.teacher_feedback,
        'submittedAt', s.submitted_at,
        'gradedAt', s.graded_at,
        'attachment', CASE
          WHEN fa.id IS NOT NULL THEN jsonb_build_object(
            'id', fa.id,
            'fileName', fa.file_name,
            'mimeType', fa.mime_type,
            'sizeBytes', fa.size_bytes
          )
          ELSE NULL
        END
      ) AS row_data,
      s.submitted_at
    FROM public.assignment_submissions s
    JOIN public.app_users u ON u.id = s.student_id
    LEFT JOIN public.file_attachments fa ON fa.id = s.attachment_id
    WHERE s.assignment_id = p_assignment_id
  ) sub;

  RETURN jsonb_build_object('ok', TRUE, 'submissions', v_items);
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_admin_grade_submission(
  p_token TEXT,
  p_submission_id UUID,
  p_grade NUMERIC,
  p_feedback TEXT DEFAULT ''
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.app_users;
BEGIN
  v_user := public._get_session_user(p_token);
  IF v_user.id IS NULL OR v_user.role <> 'admin' THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Bu işlem için öğretmen yetkisi gereklidir.');
  END IF;

  IF p_grade IS NOT NULL AND (p_grade < 0 OR p_grade > 100) THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Not 0 ile 100 arasında olmalıdır.');
  END IF;

  UPDATE public.assignment_submissions
  SET grade = p_grade,
      teacher_feedback = left(COALESCE(p_feedback, ''), 2000),
      graded_at = NOW()
  WHERE id = p_submission_id;

  RETURN jsonb_build_object('ok', TRUE);
END;
$$;

-- ============================================================================
-- 7) ÖĞRETMEN ÖĞRENCİ TAKİP PANELİ
-- ============================================================================
CREATE OR REPLACE FUNCTION public.rpc_admin_get_students(p_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.app_users;
  v_items JSONB;
BEGIN
  v_user := public._get_session_user(p_token);
  IF v_user.id IS NULL OR v_user.role <> 'admin' THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Bu alan yalnızca öğretmene açıktır.');
  END IF;

  SELECT COALESCE(jsonb_agg(row_data ORDER BY last_seen_at DESC NULLS LAST, created_at DESC), '[]'::jsonb)
  INTO v_items
  FROM (
    SELECT
      jsonb_build_object(
        'id', u.id,
        'username', u.display_username,
        'createdAt', u.created_at,
        'lastLoginAt', u.last_login_at,
        'lastSeenAt', u.last_seen_at,
        'totalActiveSeconds', u.total_active_seconds,
        'clickCount', (SELECT COUNT(*)::INTEGER FROM public.activity_logs al WHERE al.user_id = u.id AND al.event_type IN ('click', 'page_view')),
        'messageCount', (SELECT COUNT(*)::INTEGER FROM public.messages m WHERE m.sender_id = u.id),
        'submissionCount', (SELECT COUNT(*)::INTEGER FROM public.assignment_submissions s WHERE s.student_id = u.id),
        'gradedCount', (SELECT COUNT(*)::INTEGER FROM public.assignment_submissions s WHERE s.student_id = u.id AND s.grade IS NOT NULL)
      ) AS row_data,
      u.last_seen_at,
      u.created_at
    FROM public.app_users u
    WHERE u.role = 'student'
  ) sub;

  RETURN jsonb_build_object('ok', TRUE, 'students', v_items);
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_admin_get_student_activity(
  p_token TEXT,
  p_student_id UUID DEFAULT NULL,
  p_limit INTEGER DEFAULT 100
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.app_users;
  v_items JSONB;
  v_lim INTEGER;
BEGIN
  v_user := public._get_session_user(p_token);
  IF v_user.id IS NULL OR v_user.role <> 'admin' THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Bu alan yalnızca öğretmene açıktır.');
  END IF;

  v_lim := GREATEST(1, LEAST(COALESCE(p_limit, 100), 300));

  SELECT COALESCE(jsonb_agg(row_data ORDER BY created_at DESC), '[]'::jsonb)
  INTO v_items
  FROM (
    SELECT
      jsonb_build_object(
        'id', al.id,
        'userId', al.user_id,
        'username', u.display_username,
        'eventType', al.event_type,
        'targetPath', al.target_path,
        'targetLabel', al.target_label,
        'createdAt', al.created_at
      ) AS row_data,
      al.created_at
    FROM public.activity_logs al
    JOIN public.app_users u ON u.id = al.user_id
    WHERE u.role = 'student'
      AND (p_student_id IS NULL OR al.user_id = p_student_id)
    ORDER BY al.created_at DESC
    LIMIT v_lim
  ) sub;

  RETURN jsonb_build_object('ok', TRUE, 'logs', v_items);
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_admin_delete_student(
  p_token TEXT,
  p_student_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.app_users;
BEGIN
  v_user := public._get_session_user(p_token);
  IF v_user.id IS NULL OR v_user.role <> 'admin' THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Bu işlem için öğretmen yetkisi gereklidir.');
  END IF;

  DELETE FROM public.app_users WHERE id = p_student_id AND role = 'student';
  RETURN jsonb_build_object('ok', TRUE);
END;
$$;

-- ============================================================================
-- RPC ÇALIŞTIRMA YETKİLERİ
-- ============================================================================
GRANT EXECUTE ON FUNCTION public.rpc_register_student(TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_login(TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_logout(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_me(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_get_site_state() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_save_site_state(TEXT, JSONB) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_log_activity(TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_ping_activity(TEXT, INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_send_message(TEXT, TEXT, TEXT, TEXT, TEXT, INTEGER, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_get_my_messages(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_mark_thread_read(TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_admin_get_all_messages(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_download_attachment(TEXT, UUID) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_admin_create_assignment(TEXT, TEXT, TEXT, TIMESTAMPTZ, TEXT, TEXT, INTEGER, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_admin_update_assignment(TEXT, UUID, TEXT, TEXT, TIMESTAMPTZ, BOOLEAN) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_admin_delete_assignment(TEXT, UUID) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_get_assignments(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_submit_assignment(TEXT, UUID, TEXT, TEXT, TEXT, INTEGER, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_admin_get_submissions(TEXT, UUID) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_admin_grade_submission(TEXT, UUID, NUMERIC, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_admin_get_students(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_admin_get_student_activity(TEXT, UUID, INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_admin_delete_student(TEXT, UUID) TO anon, authenticated;
