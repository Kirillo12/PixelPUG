import React from 'react';

interface AppErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  AppErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Неизвестная ошибка интерфейса',
    };
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetAndReload = async () => {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('pixel-bento:')) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((key) => localStorage.removeItem(key));
    } catch {
      // Ignore storage access errors in restricted iframes
    }
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
      if ('caches' in window) {
        const names = await caches.keys();
        await Promise.all(names.map((n) => caches.delete(n)));
      }
    } catch {
      // Ignore cache/SW cleanup errors
    }
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }
    return (
      <div
        className="flex min-h-screen items-center justify-center bg-[#141416] p-6 text-[#D8D8DF]"
        role="alert"
      >
        <div className="w-full max-w-md rounded-[24px] border border-[#2C2C33] bg-[#1C1C20] p-6 space-y-4">
          <div className="space-y-1">
            <h1 className="text-lg font-bold text-[#F4ECE4]">PixelPUG не смог загрузиться</h1>
            <p className="text-xs leading-relaxed text-[#D8D8DF]/75">
              Похоже, в браузере остались повреждённые сохранённые настройки или устаревший кэш.
            </p>
          </div>
          {this.state.message && (
            <pre className="max-h-24 overflow-auto rounded-[12px] bg-[#141416] p-3 text-[11px] font-mono text-[#F4C5B4] whitespace-pre-wrap break-all">
              {this.state.message}
            </pre>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={this.handleReload}
              className="rounded-[12px] bg-[#25252C] px-4 py-2 text-xs font-semibold text-[#F4ECE4] hover:bg-[#32323A]"
            >
              Перезагрузить
            </button>
            <button
              type="button"
              onClick={this.handleResetAndReload}
              className="rounded-[12px] bg-[#B8D8BA] px-4 py-2 text-xs font-bold text-[#18331D] hover:brightness-105"
            >
              Сбросить настройки и открыть
            </button>
          </div>
        </div>
      </div>
    );
  }
}
