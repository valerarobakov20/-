
import React from 'react';
import { UserProfile } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  user: UserProfile | null;
  onLogout: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, user, onLogout }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 glass border-b border-white/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-violet-600 to-fuchsia-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-violet-200">
              <i className="fas fa-bolt text-2xl"></i>
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 tracking-tight leading-none">SchoolSync</h1>
              <span className="text-[10px] font-bold text-violet-600 uppercase tracking-widest">Digital Hub</span>
            </div>
          </div>
          
          {user && (
            <div className="flex items-center gap-6">
              <div className="hidden sm:flex flex-col items-end">
                <p className="text-sm font-bold text-slate-900">{user.firstName} {user.lastName}</p>
                <div className="flex items-center gap-2">
                   <span className="px-2 py-0.5 bg-violet-100 text-violet-700 text-[10px] font-black rounded-full uppercase">
                    {user.role === 'TEACHER' ? 'Учитель' : 'Ученик'}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400">{user.schoolName} • {user.className}</span>
                </div>
              </div>
              <button 
                onClick={onLogout}
                className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all duration-300 group"
                title="Выйти"
              >
                <i className="fas fa-power-off text-lg group-hover:scale-110"></i>
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>

      <footer className="py-12 px-4 border-t border-slate-200/60 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 opacity-50">
            <i className="fas fa-graduation-cap text-slate-900"></i>
            <span className="text-sm font-bold text-slate-900">SchoolSync v2.0</span>
          </div>
          <p className="text-slate-400 text-xs font-medium tracking-wide">
            Электронный образовательный кампус &copy; {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </div>
  );
};
