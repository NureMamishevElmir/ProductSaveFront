import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Icon } from './Icon';

export function Layout() {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-slate-50">
      <div className="hidden md:block sticky top-0 h-screen">
        <Sidebar />
      </div>

      {open && (
        <div className="md:hidden fixed inset-0 z-40">
          <div
            className="absolute inset-0 bg-slate-900/40"
            onClick={() => setOpen(false)}
          />
          <div className="relative h-full w-60 bg-white shadow-lg">
            <Sidebar onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="md:hidden sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            className="btn-ghost px-2 py-2"
            onClick={() => setOpen(true)}
            aria-label="Меню"
          >
            <Icon.Dashboard style={{ width: 20, height: 20 }} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
              P
            </div>
            <span className="text-sm font-semibold text-slate-900">ProductSave</span>
          </div>
          <div className="w-8" />
        </header>

        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>

        <footer className="px-4 sm:px-8 py-5 text-xs text-slate-400 border-t border-slate-200 mt-4">
          © {new Date().getFullYear()} ProductSave
        </footer>
      </div>
    </div>
  );
}
