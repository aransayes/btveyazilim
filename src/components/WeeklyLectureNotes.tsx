import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookMarked,
  CheckSquare,
  Download,
  FileDown,
  Home,
  Printer,
  RotateCcw,
  Square,
  Table2,
} from 'lucide-react';
import { LectureNote, Topic } from '../types/database';

interface WeeklyLectureNotesProps {
  gradeName: string;
  themeTitle: string;
  topic: Topic;
  note: LectureNote;
}

function slugifyTurkish(text: string): string {
  return text
    .toLocaleLowerCase('tr-TR')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/ü/g, 'u')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function triggerFileDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const WeeklyLectureNotes: React.FC<WeeklyLectureNotesProps> = ({
  gradeName,
  themeTitle,
  topic,
  note,
}) => {
  const [checkedBullets, setCheckedBullets] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setCheckedBullets({});
  }, [topic.id]);

  const totalBullets = note.bulletNotes.length;
  const checkedCount = note.bulletNotes.filter((_, idx) => checkedBullets[idx]).length;
  const progressPercent = totalBullets > 0 ? Math.round((checkedCount / totalBullets) * 100) : 0;

  const toggleBullet = (idx: number) => {
    setCheckedBullets((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const baseFileName = `hafta-${topic.weekNumber}-${slugifyTurkish(topic.title) || 'ders-notu'}`;

  const handleDownloadTxt = () => {
    const lines: string[] = [
      `${gradeName} - ${topic.weekLabel} DERS NOTU`,
      `Tema: ${themeTitle}`,
      `Konu: ${topic.title} (Ders Kitabı s. ${topic.pageNumber})`,
      '============================================================',
      '',
      '1. HAFTANIN ÖZETİ',
      note.quickSummary,
      '',
      '2. DEFTERE YAZILACAK TEMEL MADDELER',
      ...note.bulletNotes.map((item, idx) => `${idx + 1}. ${item}`),
      '',
      '3. KAVRAM - AÇIKLAMA TABLOSU',
      ...note.keyTable.map((row) => `- ${row.concept}: ${row.explanation}`),
      '',
      '4. DERSTE VE SINAVDA DİKKAT ET',
      ...note.examTips.map((tip, idx) => `* ${idx + 1}) ${tip}`),
      '',
      '5. EVDE KISA PEKİŞTİRME GÖREVİ',
      note.homeworkPrompt,
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    triggerFileDownload(blob, `${baseFileName}.txt`);
  };

  const handleDownloadWord = () => {
    const html = `
<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40"
      lang="tr">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(topic.title)} - Ders Notu</title>
  <style>
    body { font-family: Calibri, Arial, sans-serif; color: #1e293b; line-height: 1.5; padding: 16px; }
    h1 { color: #1e3a8a; font-size: 20pt; margin-bottom: 4px; }
    .meta { color: #475569; font-size: 10.5pt; margin-bottom: 16px; border-bottom: 2px solid #cbd5e1; padding-bottom: 8px; }
    h2 { color: #0f766e; font-size: 13pt; margin-top: 18px; margin-bottom: 8px; }
    .box { background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px 12px; margin-bottom: 12px; }
    ul, ol { margin-top: 4px; margin-bottom: 12px; padding-left: 22px; }
    li { margin-bottom: 6px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; margin-bottom: 14px; }
    th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; vertical-align: top; }
    th { background: #e2e8f0; color: #0f172a; }
  </style>
</head>
<body>
  <h1>${escapeHtml(topic.title)}</h1>
  <div class="meta">${escapeHtml(gradeName)} · ${escapeHtml(topic.weekLabel)} · ${escapeHtml(themeTitle)} · Ders Kitabı s. ${topic.pageNumber}</div>

  <h2>1. Haftanın Özeti</h2>
  <div class="box">${escapeHtml(note.quickSummary)}</div>

  <h2>2. Deftere Yazılacak Temel Maddeler</h2>
  <ol>
    ${note.bulletNotes.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
  </ol>

  <h2>3. Kavram – Açıklama Tablosu</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 30%;">Kavram</th>
        <th>Açıklama</th>
      </tr>
    </thead>
    <tbody>
      ${note.keyTable
        .map(
          (row) =>
            `<tr><td><strong>${escapeHtml(row.concept)}</strong></td><td>${escapeHtml(row.explanation)}</td></tr>`
        )
        .join('')}
    </tbody>
  </table>

  <h2>4. Derste ve Sınavda Dikkat Et</h2>
  <ul>
    ${note.examTips.map((tip) => `<li>${escapeHtml(tip)}</li>`).join('')}
  </ul>

  <h2>5. Evde Kısa Pekiştirme Görevi</h2>
  <div class="box">${escapeHtml(note.homeworkPrompt)}</div>
</body>
</html>`;

    const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
    triggerFileDownload(blob, `${baseFileName}.doc`);
  };

  return (
    <div className="space-y-6">
      {/* Header & Download Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase tracking-wide text-teal-700">
              {gradeName} · {topic.weekLabel} · Ders Kitabı s. {topic.pageNumber}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Haftalık Öğrenci Ders Notu
            </h2>
            <p className="text-sm text-slate-600">{themeTitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Yazdır
            </button>
            <button
              type="button"
              onClick={handleDownloadWord}
              className="min-h-[42px] px-3.5 py-2 rounded-lg bg-indigo-600 text-white text-xs sm:text-sm font-semibold hover:bg-indigo-700 transition inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              Word (.doc) İndir
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="min-h-[42px] px-3.5 py-2 rounded-lg border border-teal-300 bg-teal-50 text-teal-800 text-xs sm:text-sm font-semibold hover:bg-teal-100 transition inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Metin (.txt) İndir
            </button>
          </div>
        </div>

        {/* Haftanın Özeti */}
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 sm:p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-indigo-800">
            <BookMarked className="w-4 h-4" />
            <span>Haftanın Özeti</span>
          </div>
          <p className="text-sm sm:text-base text-slate-800 leading-relaxed">{note.quickSummary}</p>
        </div>
      </div>

      {/* Deftere Yazılacak Temel Maddeler */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">Deftere Yazılacak Temel Maddeler</h3>
            <p className="text-xs sm:text-sm text-slate-500">
              Defterine geçirdiğin her maddenin üzerine tıklayarak ilerlemeni takip edebilirsin.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold tabular-nums whitespace-nowrap shrink-0">
              {checkedCount} / {totalBullets} madde deftere geçirildi
            </span>
            {checkedCount > 0 && (
              <button
                type="button"
                onClick={() => setCheckedBullets({})}
                className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer print:hidden"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                İşaretleri Temizle
              </button>
            )}
          </div>
        </div>

        <div className="h-2 w-full rounded-md bg-slate-100 overflow-hidden print:hidden">
          <div
            className="h-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="space-y-2.5">
          {note.bulletNotes.map((item, idx) => {
            const isChecked = Boolean(checkedBullets[idx]);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => toggleBullet(idx)}
                aria-pressed={isChecked}
                className={`w-full min-h-[48px] text-left rounded-xl border p-3.5 transition flex items-start gap-3 cursor-pointer ${
                  isChecked
                    ? 'border-emerald-300 bg-emerald-50/70 text-slate-700'
                    : 'border-slate-200 bg-slate-50/60 hover:border-indigo-300 hover:bg-white text-slate-800'
                }`}
              >
                <span className="shrink-0 mt-0.5 text-emerald-600">
                  {isChecked ? (
                    <CheckSquare className="w-5 h-5" />
                  ) : (
                    <Square className="w-5 h-5 text-slate-400" />
                  )}
                </span>
                <span className="text-xs font-bold text-slate-500 tabular-nums mt-0.5 shrink-0">
                  {idx + 1}.
                </span>
                <span
                  className={`text-sm sm:text-base leading-relaxed flex-1 ${
                    isChecked ? 'line-through text-slate-500' : 'text-slate-800'
                  }`}
                >
                  {item}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Kavram – Açıklama Tablosu */}
      {note.keyTable.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg font-extrabold text-slate-900">Kavram – Açıklama Tablosu</h3>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200">
                  <th className="py-3 px-4 text-xs font-bold uppercase tracking-wide text-slate-700 w-1/3">
                    Kavram
                  </th>
                  <th className="py-3 px-4 text-xs font-bold uppercase tracking-wide text-slate-700">
                    Açıklama
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm sm:text-base">
                {note.keyTable.map((row, idx) => (
                  <tr key={idx} className={idx % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'}>
                    <td className="py-3 px-4 font-bold text-slate-900 align-top">{row.concept}</td>
                    <td className="py-3 px-4 text-slate-700 leading-relaxed align-top">
                      {row.explanation}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Derste ve Sınavda Dikkat Et + Evde Kısa Pekiştirme */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 text-amber-900">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <h3 className="text-base sm:text-lg font-extrabold">Derste ve Sınavda Dikkat Et</h3>
          </div>
          <ul className="space-y-2.5">
            {note.examTips.map((tip, idx) => (
              <li
                key={idx}
                className="rounded-xl bg-white/85 border border-amber-200/80 p-3.5 text-sm sm:text-base text-slate-800 leading-relaxed flex items-start gap-2.5"
              >
                <span className="w-6 h-6 rounded-md bg-amber-500 text-white text-xs font-bold flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                  {idx + 1}
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-teal-900">
              <Home className="w-5 h-5 text-teal-600 shrink-0" />
              <h3 className="text-base sm:text-lg font-extrabold">Evde Kısa Pekiştirme Görevi</h3>
            </div>
            <p className="text-sm sm:text-base text-slate-800 leading-relaxed bg-white/85 border border-teal-200/80 rounded-xl p-4">
              {note.homeworkPrompt}
            </p>
          </div>
          <div className="text-xs text-teal-800 font-medium">
            İpucu: Görevini tamamladıktan sonra &ldquo;Değerlendirme&rdquo; sekmesindeki etkinliklerle kendini sınayabilirsin.
          </div>
        </div>
      </div>
    </div>
  );
};
