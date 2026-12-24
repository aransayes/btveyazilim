export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

const BLOCKED_EXTENSIONS =
  /\.(exe|bat|cmd|sh|bash|ps1|vbs|msi|dll|js|mjs|cjs|htm|html|svg|php|jar|com|scr)$/i;

export interface PreparedFileUpload {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  contentBase64: string;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatActiveDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds || 0));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  if (hours > 0) return `${hours} sa ${minutes} dk`;
  if (minutes > 0) return `${minutes} dk ${seconds} sn`;
  return `${seconds} sn`;
}

export function formatDateTimeTr(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function sanitizeDownloadName(raw: string): string {
  return (raw || 'dosya').replace(/[\\/:*?"<>|\u0000-\u001F]/g, '_').slice(0, 160) || 'dosya';
}

export async function prepareFileForUpload(file: File): Promise<PreparedFileUpload> {
  if (BLOCKED_EXTENSIONS.test(file.name)) {
    throw new Error('Güvenlik nedeniyle çalıştırılabilir veya web kod dosyaları (.html, .js, .exe vb.) yüklenemez.');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Dosya boyutu en fazla 5 MB olabilir.');
  }

  const contentBase64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Dosya okunamadı.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      if (commaIdx === -1) {
        reject(new Error('Dosya verisi hazırlanamadı.'));
        return;
      }
      resolve(result.slice(commaIdx + 1));
    };
    reader.readAsDataURL(file);
  });

  return {
    fileName: sanitizeDownloadName(file.name),
    mimeType: file.type || 'application/octet-stream',
    sizeBytes: file.size,
    contentBase64,
  };
}

export function triggerBase64Download(fileName: string, contentBase64: string): void {
  const binary = atob(contentBase64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  // Güvenli indirme için her zaman application/octet-stream kullanılır
  const blob = new Blob([bytes], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = sanitizeDownloadName(fileName);
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
