import { supabase, isSchemaMissingError } from './supabase';
import type { PreparedFileUpload } from './fileUtils';
import type { NormalizedDatabase } from '../types/database';

export type UserRole = 'admin' | 'student';

export interface AuthUser {
  id: string;
  username: string;
  role: UserRole;
}

export interface AttachmentMeta {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}

export interface MessageRecord {
  id: string;
  senderId: string;
  senderUsername: string;
  senderRole: UserRole;
  recipientId: string;
  recipientUsername: string;
  recipientRole: UserRole;
  body: string;
  isRead: boolean;
  createdAt: string;
  attachment: AttachmentMeta | null;
}

export interface SubmissionRecord {
  id: string;
  assignmentId?: string;
  studentId?: string;
  studentUsername?: string;
  answerText: string;
  grade: number | null;
  teacherFeedback: string | null;
  submittedAt: string;
  gradedAt: string | null;
  attachment: AttachmentMeta | null;
}

export interface AssignmentRecord {
  id: string;
  title: string;
  description: string;
  dueAt: string | null;
  isActive: boolean;
  isExpired: boolean;
  effectiveActive: boolean;
  createdAt: string;
  attachment: AttachmentMeta | null;
  submissionCount: number | null;
  gradedCount: number | null;
  mySubmission: SubmissionRecord | null;
}

export interface StudentSummary {
  id: string;
  username: string;
  createdAt: string;
  lastLoginAt: string | null;
  lastSeenAt: string | null;
  totalActiveSeconds: number;
  clickCount: number;
  messageCount: number;
  submissionCount: number;
  gradedCount: number;
}

export interface ActivityLogRecord {
  id: number;
  userId: string;
  username: string;
  eventType: 'login' | 'logout' | 'page_view' | 'click' | 'message_sent' | 'assignment_submit';
  targetPath: string;
  targetLabel: string;
  createdAt: string;
}

export interface ApiResult<T = Record<string, never>> {
  ok: boolean;
  message?: string;
  schemaMissing?: boolean;
  data?: T;
}

async function callRpc<T>(
  fnName: string,
  params?: Record<string, unknown>
): Promise<{ ok: boolean; payload: Record<string, unknown> & Partial<T>; message?: string; schemaMissing?: boolean }> {
  try {
    const { data, error } = await supabase.rpc(fnName, params ?? {});
    if (error) {
      const missing = isSchemaMissingError(error.message);
      return {
        ok: false,
        payload: {},
        schemaMissing: missing,
        message: missing
          ? 'Veritabanı tabloları henüz kurulmamış. Lütfen supabase_schema.sql dosyasını Supabase SQL Editor içinde çalıştırın.'
          : error.message || 'Sunucu iletişim hatası oluştu.',
      };
    }
    const obj = (data ?? {}) as Record<string, unknown> & Partial<T>;
    if (obj.ok === false) {
      return {
        ok: false,
        payload: obj,
        message: typeof obj.message === 'string' ? obj.message : 'İşlem tamamlanamadı.',
      };
    }
    return { ok: true, payload: obj };
  } catch (err) {
    return {
      ok: false,
      payload: {},
      message: err instanceof Error ? err.message : 'Bağlantı hatası oluştu.',
    };
  }
}

export async function apiRegisterStudent(username: string, password: string): Promise<ApiResult> {
  const res = await callRpc('rpc_register_student', {
    p_username: username,
    p_password: password,
  });
  return {
    ok: res.ok,
    schemaMissing: res.schemaMissing,
    message:
      res.message ||
      (typeof res.payload.message === 'string'
        ? res.payload.message
        : 'Kayıt tamamlandı.'),
  };
}

export async function apiLogin(
  username: string,
  password: string
): Promise<ApiResult<{ token: string; user: AuthUser }>> {
  const res = await callRpc<{ token: string; user: AuthUser }>('rpc_login', {
    p_username: username,
    p_password: password,
  });
  if (!res.ok || !res.payload.token || !res.payload.user) {
    return {
      ok: false,
      schemaMissing: res.schemaMissing,
      message: res.message || 'Giriş yapılamadı.',
    };
  }
  return {
    ok: true,
    data: { token: res.payload.token, user: res.payload.user },
  };
}

export async function apiLogout(token: string): Promise<void> {
  await callRpc('rpc_logout', { p_token: token });
}

export async function apiGetSiteState(): Promise<
  ApiResult<{ payload: Partial<NormalizedDatabase> | null; updatedAt: string | null }>
> {
  const res = await callRpc<{ payload: Partial<NormalizedDatabase> | null; updatedAt: string | null }>(
    'rpc_get_site_state'
  );
  if (!res.ok) {
    return { ok: false, schemaMissing: res.schemaMissing, message: res.message };
  }
  return {
    ok: true,
    data: {
      payload: (res.payload.payload as Partial<NormalizedDatabase> | null) ?? null,
      updatedAt: (res.payload.updatedAt as string | null) ?? null,
    },
  };
}

export async function apiSaveSiteState(
  token: string,
  payload: NormalizedDatabase
): Promise<ApiResult<{ updatedAt: string }>> {
  const res = await callRpc<{ updatedAt: string }>('rpc_save_site_state', {
    p_token: token,
    p_payload: payload,
  });
  return {
    ok: res.ok,
    schemaMissing: res.schemaMissing,
    message: res.message,
    data: res.ok ? { updatedAt: String(res.payload.updatedAt || new Date().toISOString()) } : undefined,
  };
}

export async function apiLogActivity(
  token: string,
  eventType: ActivityLogRecord['eventType'],
  targetPath: string,
  targetLabel: string
): Promise<void> {
  await callRpc('rpc_log_activity', {
    p_token: token,
    p_event_type: eventType,
    p_target_path: targetPath,
    p_target_label: targetLabel,
  });
}

export async function apiPingActivity(token: string, seconds: number): Promise<void> {
  await callRpc('rpc_ping_activity', {
    p_token: token,
    p_seconds: seconds,
  });
}

export async function apiSendMessage(
  token: string,
  recipientUsername: string,
  body: string,
  file?: PreparedFileUpload | null
): Promise<ApiResult> {
  const res = await callRpc('rpc_send_message', {
    p_token: token,
    p_recipient_username: recipientUsername,
    p_body: body,
    p_file_name: file?.fileName ?? null,
    p_mime_type: file?.mimeType ?? null,
    p_size_bytes: file?.sizeBytes ?? null,
    p_content_base64: file?.contentBase64 ?? null,
  });
  return { ok: res.ok, schemaMissing: res.schemaMissing, message: res.message };
}

export async function apiGetMyMessages(
  token: string
): Promise<ApiResult<{ teacherUsername: string; messages: MessageRecord[] }>> {
  const res = await callRpc<{ teacherUsername: string; messages: MessageRecord[] }>(
    'rpc_get_my_messages',
    { p_token: token }
  );
  if (!res.ok) return { ok: false, schemaMissing: res.schemaMissing, message: res.message };
  return {
    ok: true,
    data: {
      teacherUsername: String(res.payload.teacherUsername || 'burak'),
      messages: Array.isArray(res.payload.messages) ? res.payload.messages : [],
    },
  };
}

export async function apiMarkThreadRead(token: string, otherUsername: string): Promise<void> {
  await callRpc('rpc_mark_thread_read', {
    p_token: token,
    p_other_username: otherUsername,
  });
}

export async function apiAdminGetAllMessages(
  token: string
): Promise<ApiResult<MessageRecord[]>> {
  const res = await callRpc<{ messages: MessageRecord[] }>('rpc_admin_get_all_messages', {
    p_token: token,
  });
  if (!res.ok) return { ok: false, schemaMissing: res.schemaMissing, message: res.message };
  return {
    ok: true,
    data: Array.isArray(res.payload.messages) ? res.payload.messages : [],
  };
}

export async function apiDownloadAttachment(
  token: string,
  attachmentId: string
): Promise<ApiResult<{ fileName: string; mimeType: string; sizeBytes: number; contentBase64: string }>> {
  const res = await callRpc<{
    file: { fileName: string; mimeType: string; sizeBytes: number; contentBase64: string };
  }>('rpc_download_attachment', {
    p_token: token,
    p_attachment_id: attachmentId,
  });
  if (!res.ok || !res.payload.file) {
    return { ok: false, schemaMissing: res.schemaMissing, message: res.message || 'Dosya indirilemedi.' };
  }
  return { ok: true, data: res.payload.file };
}

export async function apiAdminCreateAssignment(
  token: string,
  payload: {
    title: string;
    description: string;
    dueAt: string | null;
    file?: PreparedFileUpload | null;
  }
): Promise<ApiResult> {
  const res = await callRpc('rpc_admin_create_assignment', {
    p_token: token,
    p_title: payload.title,
    p_description: payload.description,
    p_due_at: payload.dueAt,
    p_file_name: payload.file?.fileName ?? null,
    p_mime_type: payload.file?.mimeType ?? null,
    p_size_bytes: payload.file?.sizeBytes ?? null,
    p_content_base64: payload.file?.contentBase64 ?? null,
  });
  return { ok: res.ok, schemaMissing: res.schemaMissing, message: res.message };
}

export async function apiAdminUpdateAssignment(
  token: string,
  payload: {
    assignmentId: string;
    title: string;
    description: string;
    dueAt: string | null;
    isActive: boolean;
  }
): Promise<ApiResult> {
  const res = await callRpc('rpc_admin_update_assignment', {
    p_token: token,
    p_assignment_id: payload.assignmentId,
    p_title: payload.title,
    p_description: payload.description,
    p_due_at: payload.dueAt,
    p_is_active: payload.isActive,
  });
  return { ok: res.ok, schemaMissing: res.schemaMissing, message: res.message };
}

export async function apiAdminDeleteAssignment(token: string, assignmentId: string): Promise<ApiResult> {
  const res = await callRpc('rpc_admin_delete_assignment', {
    p_token: token,
    p_assignment_id: assignmentId,
  });
  return { ok: res.ok, schemaMissing: res.schemaMissing, message: res.message };
}

export async function apiGetAssignments(
  token: string
): Promise<ApiResult<{ assignments: AssignmentRecord[]; serverNow: string }>> {
  const res = await callRpc<{ assignments: AssignmentRecord[]; serverNow: string }>(
    'rpc_get_assignments',
    { p_token: token }
  );
  if (!res.ok) return { ok: false, schemaMissing: res.schemaMissing, message: res.message };
  return {
    ok: true,
    data: {
      assignments: Array.isArray(res.payload.assignments) ? res.payload.assignments : [],
      serverNow: String(res.payload.serverNow || new Date().toISOString()),
    },
  };
}

export async function apiSubmitAssignment(
  token: string,
  assignmentId: string,
  answerText: string,
  file?: PreparedFileUpload | null
): Promise<ApiResult> {
  const res = await callRpc('rpc_submit_assignment', {
    p_token: token,
    p_assignment_id: assignmentId,
    p_answer_text: answerText,
    p_file_name: file?.fileName ?? null,
    p_mime_type: file?.mimeType ?? null,
    p_size_bytes: file?.sizeBytes ?? null,
    p_content_base64: file?.contentBase64 ?? null,
  });
  return {
    ok: res.ok,
    schemaMissing: res.schemaMissing,
    message:
      res.message ||
      (typeof res.payload.message === 'string' ? res.payload.message : 'Ödev gönderildi.'),
  };
}

export async function apiAdminGetSubmissions(
  token: string,
  assignmentId: string
): Promise<ApiResult<SubmissionRecord[]>> {
  const res = await callRpc<{ submissions: SubmissionRecord[] }>('rpc_admin_get_submissions', {
    p_token: token,
    p_assignment_id: assignmentId,
  });
  if (!res.ok) return { ok: false, schemaMissing: res.schemaMissing, message: res.message };
  return {
    ok: true,
    data: Array.isArray(res.payload.submissions) ? res.payload.submissions : [],
  };
}

export async function apiAdminGradeSubmission(
  token: string,
  submissionId: string,
  grade: number | null,
  feedback: string
): Promise<ApiResult> {
  const res = await callRpc('rpc_admin_grade_submission', {
    p_token: token,
    p_submission_id: submissionId,
    p_grade: grade,
    p_feedback: feedback,
  });
  return { ok: res.ok, schemaMissing: res.schemaMissing, message: res.message };
}

export async function apiAdminGetStudents(token: string): Promise<ApiResult<StudentSummary[]>> {
  const res = await callRpc<{ students: StudentSummary[] }>('rpc_admin_get_students', {
    p_token: token,
  });
  if (!res.ok) return { ok: false, schemaMissing: res.schemaMissing, message: res.message };
  return {
    ok: true,
    data: Array.isArray(res.payload.students) ? res.payload.students : [],
  };
}

export async function apiAdminGetStudentActivity(
  token: string,
  studentId?: string | null,
  limit = 120
): Promise<ApiResult<ActivityLogRecord[]>> {
  const res = await callRpc<{ logs: ActivityLogRecord[] }>('rpc_admin_get_student_activity', {
    p_token: token,
    p_student_id: studentId ?? null,
    p_limit: limit,
  });
  if (!res.ok) return { ok: false, schemaMissing: res.schemaMissing, message: res.message };
  return {
    ok: true,
    data: Array.isArray(res.payload.logs) ? res.payload.logs : [],
  };
}

export async function apiAdminDeleteStudent(token: string, studentId: string): Promise<ApiResult> {
  const res = await callRpc('rpc_admin_delete_student', {
    p_token: token,
    p_student_id: studentId,
  });
  return { ok: res.ok, schemaMissing: res.schemaMissing, message: res.message };
}
