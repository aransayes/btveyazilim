import React from 'react';
import { ArrowLeft, FileText } from 'lucide-react';
import { useDatabase } from '../store/DatabaseContext';
import { IconMapper } from '../components/IconMapper';

interface CustomPageViewProps {
  menuId: string;
  onNavigate: (path: string) => void;
}

export const CustomPageView: React.FC<CustomPageViewProps> = ({ menuId, onNavigate }) => {
  const { db } = useDatabase();
  const item = db.menuItems.find((m) => m.id === menuId);

  if (!item) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <FileText className="mx-auto h-10 w-10 text-slate-300" />
        <h1 className="mt-3 text-xl font-bold text-slate-900">Sayfa Bulunamadı</h1>
        <p className="mt-1 text-sm text-slate-600">
          Aradığınız özel menü sayfası kaldırılmış veya taşınmış olabilir.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="mt-5 inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#0F4C81] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0c3d69]"
        >
          <ArrowLeft className="h-4 w-4" />
          Ana Sayfaya Dön
        </button>
      </section>
    );
  }

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F4C81]/10 text-[#0F4C81]">
            <IconMapper name={item.icon} className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0284C7]">
              Özel Menü Sayfası
            </p>
            <h1 className="mt-0.5 text-2xl font-bold text-slate-900">{item.label}</h1>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Ana Sayfa
        </button>
      </div>

      <div className="whitespace-pre-wrap text-base leading-8 text-slate-700">
        {item.customContent?.trim()
          ? item.customContent
          : 'Bu sayfanın içeriğini Yönetim Paneli > Sol Menü bölümünden istediğiniz zaman düzenleyebilirsiniz.'}
      </div>
    </article>
  );
};
