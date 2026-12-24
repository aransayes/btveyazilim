import React from 'react';
import { Trophy, Calendar, Building2, GraduationCap, ExternalLink } from 'lucide-react';
import { useDatabase } from '../store/DatabaseContext';

export const CompetitionsPage: React.FC = () => {
  const { db } = useDatabase();

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-start gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-[#D97706]">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#D97706]">
              Ulusal ve Okul İçi Teknoloji Etkinlikleri
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              Bilişim, Kodlama ve Proje Yarışmaları
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              5. ve 6. sınıf öğrencilerimizin katılabileceği güncel teknoloji, robotik, algoritma ve
              tasarım yarışmalarını takip edin.
            </p>
          </div>
        </div>
      </section>

      {db.competitions.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Şu an listelenen yarışma bulunmuyor. Yönetim Paneli üzerinden yeni yarışma duyurusu
          ekleyebilirsiniz.
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-4">
          {db.competitions.map((comp) => (
            <article
              key={comp.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#0284C7]/50"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-500">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0F4C81]">
                      <Building2 className="h-3.5 w-3.5" />
                      {comp.organizer}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <GraduationCap className="h-3.5 w-3.5" />
                      {comp.gradeLevel}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#D97706]">
                      <Calendar className="h-3.5 w-3.5" />
                      Son Başvuru: {comp.deadline}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900">{comp.title}</h2>
                  <p className="text-sm leading-relaxed text-slate-600">{comp.summary}</p>
                </div>

                {comp.url && (
                  <a
                    href={comp.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0F4C81] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0c3d69]"
                  >
                    <span>Yarışma Sayfası</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
};
