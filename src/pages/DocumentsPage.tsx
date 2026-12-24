import React, { useMemo, useState } from 'react';
import {
  FileText,
  Search,
  Printer,
  Download,
  X,
  FolderOpen,
  Calendar,
  BookOpen,
} from 'lucide-react';
import { useDatabase } from '../store/DatabaseContext';
import { DocumentCategory, DocumentItem } from '../types/database';

const CATEGORY_LABELS: Record<'all' | DocumentCategory, string> = {
  all: 'Tümü',
  zumre: 'Zümre Tutanakları',
  'ders-plani': 'Yıllık & Ders Planları',
  kulup: 'Kulüp Dosyaları',
  laboratuvar: 'Laboratuvar Evrakları',
  'rehberlik-bep': 'Rehberlik & BEP',
};

const CATEGORY_ORDER: Array<'all' | DocumentCategory> = [
  'all',
  'zumre',
  'ders-plani',
  'kulup',
  'laboratuvar',
  'rehberlik-bep',
];

function downloadBlob(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function slugifyTurkish(text: string): string {
  return text
    .toLowerCase()
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const DocumentsPage: React.FC = () => {
  const { db } = useDatabase();
  const [selectedCategory, setSelectedCategory] = useState<'all' | DocumentCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDoc, setActiveDoc] = useState<DocumentItem | null>(null);

  const filteredDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return db.documents.filter((doc) => {
      const catMatch = selectedCategory === 'all' || doc.category === selectedCategory;
      const queryMatch =
        !q ||
        doc.title.toLowerCase().includes(q) ||
        doc.description.toLowerCase().includes(q) ||
        doc.gradeScope.toLowerCase().includes(q) ||
        doc.content.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [db.documents, selectedCategory, searchQuery]);

  const handleDownloadTxt = (doc: DocumentItem) => {
    const header = `${doc.title}\nKategori: ${CATEGORY_LABELS[doc.category]} | Kapsam: ${doc.gradeScope} | Güncelleme: ${doc.updatedAt}\nOkul: ${db.siteSettings.schoolName} | Öğretmen: ${db.siteSettings.teacherName}\n${'='.repeat(64)}\n\n`;
    downloadBlob(
      `${slugifyTurkish(doc.title)}.txt`,
      header + doc.content,
      'text/plain;charset=utf-8'
    );
  };

  const handleDownloadDoc = (doc: DocumentItem) => {
    const escapedContent = doc.content
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br/>');
    const html = `<!DOCTYPE html>
<html lang="tr">
<head><meta charset="utf-8" /><title>${doc.title}</title>
<style>
  body { font-family: Calibri, Arial, sans-serif; line-height: 1.6; color: #0f172a; margin: 24px; }
  h1 { color: #0f4c81; font-size: 20px; border-bottom: 2px solid #0f4c81; padding-bottom: 6px; }
  .meta { color: #475569; font-size: 13px; margin-bottom: 16px; }
  .content { font-size: 14px; white-space: pre-wrap; }
</style>
</head>
<body>
  <h1>${doc.title}</h1>
  <div class="meta">${db.siteSettings.schoolName} · ${db.siteSettings.academicYear} · ${CATEGORY_LABELS[doc.category]} · ${doc.gradeScope} · ${db.siteSettings.teacherName}</div>
  <div class="content">${escapedContent}</div>
</body>
</html>`;
    downloadBlob(
      `${slugifyTurkish(doc.title)}.doc`,
      '\ufeff' + html,
      'application/msword;charset=utf-8'
    );
  };

  const handlePrintDoc = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs no-print">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0284C7]">
              Öğretmen Arşivi · {db.siteSettings.academicYear}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              BTY Öğretmen Evrakları ve Dosyaları
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Zümre tutanakları, yıllık ve ders planları, bilişim kulübü dosyaları, BT sınıfı
              kuralları ile rehberlik/BEP şablonlarını inceleyin, yazdırın veya Word/Metin olarak
              indirin.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700">
            <FolderOpen className="h-4 w-4 text-[#0F4C81]" />
            <span>{db.documents.length} Hazır Evrak</span>
          </div>
        </div>

        {/* Search & Category Filters */}
        <div className="mt-5 space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Evrak başlığı, sınıf kapsamı veya içerikte ara..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0284C7] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORY_ORDER.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[40px] whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-[#0F4C81] text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Documents List */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 no-print">
        {filteredDocs.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <FileText className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-base font-semibold text-slate-800">
              Aradığınız kriterlere uygun evrak bulunamadı.
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Farklı bir kategori seçebilir veya Yönetim Paneli üzerinden yeni evrak ekleyebilirsiniz.
            </p>
          </div>
        ) : (
          filteredDocs.map((doc) => (
            <article
              key={doc.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#0284C7]/50"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500">
                  <span className="font-semibold text-[#0F4C81]">
                    {CATEGORY_LABELS[doc.category]}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {doc.updatedAt}
                  </span>
                </div>

                <h2 className="mt-2 text-lg font-bold text-slate-900">{doc.title}</h2>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  Kapsam: {doc.gradeScope}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {doc.description}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setActiveDoc(doc)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0F4C81] px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0c3d69]"
                >
                  <BookOpen className="h-4 w-4" />
                  Önizle ve Yazdır
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadDoc(doc)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <Download className="h-4 w-4 text-[#0284C7]" />
                  Word (.doc)
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadTxt(doc)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <Download className="h-4 w-4 text-slate-500" />
                  Metin (.txt)
                </button>
              </div>
            </article>
          ))
        )}
      </section>

      {/* Document Preview & Print Modal */}
      {activeDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 print:static print:bg-white print:p-0"
          role="dialog"
          aria-modal="true"
          aria-labelledby="doc-modal-title"
        >
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl print:max-h-none print:max-w-none print:rounded-none print:border-0 print:shadow-none">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-50 px-6 py-4 print:bg-white">
              <div>
                <p className="text-xs font-semibold text-[#0284C7]">
                  {CATEGORY_LABELS[activeDoc.category]} · {activeDoc.gradeScope} ·{' '}
                  {activeDoc.updatedAt}
                </p>
                <h2 id="doc-modal-title" className="mt-1 text-xl font-bold text-slate-900">
                  {activeDoc.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveDoc(null)}
                aria-label="Kapat"
                className="no-print flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body (Printable) */}
            <div className="overflow-y-auto px-6 py-5">
              <div className="mb-4 border-b border-slate-200 pb-3 text-xs text-slate-600">
                <strong>{db.siteSettings.schoolName}</strong> · {db.siteSettings.academicYear} · Ders
                Öğretmeni: <strong>{db.siteSettings.teacherName}</strong>
              </div>
              <div className="whitespace-pre-wrap font-sans text-sm leading-7 text-slate-800">
                {activeDoc.content}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="no-print flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3.5">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handlePrintDoc}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0F4C81] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0c3d69]"
                >
                  <Printer className="h-4 w-4" />
                  Yazdır
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadDoc(activeDoc)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <Download className="h-4 w-4 text-[#0284C7]" />
                  Word (.doc) İndir
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadTxt(activeDoc)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <Download className="h-4 w-4 text-slate-500" />
                  Metin (.txt) İndir
                </button>
              </div>
              <button
                type="button"
                onClick={() => setActiveDoc(null)}
                className="min-h-[40px] whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
