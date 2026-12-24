import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Beklenmeyen bir görüntüleme hatası oluştu.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Uygulama hatası yakalandı:', error);
  }

  handleReload = (): void => {
    window.location.reload();
  };

  handleResetAndReload = (): void => {
    try {
      window.localStorage.removeItem('bty_ogretmen_gunlugu_db_v1');
      window.sessionStorage.removeItem('bty_admin_session_v1');
    } catch {
      // ignore storage errors
    }
    window.location.hash = '#/';
    window.location.reload();
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-slate-200 rounded-2xl shadow-sm p-8 text-center">
            <div className="w-12 h-12 rounded-xl bg-sky-50 text-[#0F4C81] flex items-center justify-center mx-auto mb-4 font-bold text-xl">
              !
            </div>
            <h1 className="text-xl font-bold text-slate-900 mb-2">
              Sayfa yüklenirken bir sorun oluştu
            </h1>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              Tarayıcı önbelleğindeki eski bir veri veya geçici bir bağlantı hatası nedeniyle içerik
              görüntülenemedi. Sayfayı yenileyebilir veya yerel verileri sıfırlayarak devam
              edebilirsiniz.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={this.handleReload}
                className="px-4 py-2.5 rounded-lg bg-[#0F4C81] text-white text-sm font-semibold hover:bg-[#0c3d68] transition-colors cursor-pointer"
              >
                Sayfayı Yenile
              </button>
              <button
                type="button"
                onClick={this.handleResetAndReload}
                className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Yerel Verileri Sıfırla ve Yenile
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
