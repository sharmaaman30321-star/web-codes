
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  activeSubject: string;
  onSelectSubject: (subject: string) => void;
  subjects: string[];
}

const Layout: React.FC<LayoutProps> = ({ children, activeSubject, onSelectSubject, subjects }) => {
  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-black text-indigo-600 flex items-center gap-2">
            <span className="p-2 bg-indigo-100 rounded-lg">🕸️</span>
            Web Code
          </h1>
          <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-[0.2em] font-black">Frontend Hub</p>
        </div>
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          <button
            onClick={() => onSelectSubject('All')}
            className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-bold transition-all ${
              activeSubject === 'All' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' : 'text-gray-500 hover:bg-gray-100'
            }`}
          >
            All Projects
          </button>
          <div className="my-4 border-t border-gray-100"></div>
          <p className="px-4 text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Sections</p>
          {subjects.map((sub) => (
            <button
              key={sub}
              onClick={() => onSelectSubject(sub)}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-bold transition-all ${
                activeSubject === sub ? 'bg-indigo-50 text-indigo-700' : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              {sub}
            </button>
          ))}
        </nav>
        <div className="p-4 bg-gray-50 border-t border-gray-200">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
              AI
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase">Analysis</p>
              <p className="text-xs text-indigo-600 font-bold">Gemini Flash 3</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-black text-gray-800 tracking-tight">{activeSubject === 'All' ? 'Latest Uploads' : activeSubject}</h2>
            <div className="hidden sm:block h-6 w-[1px] bg-gray-200 mx-2"></div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest hidden sm:block">Modern Web Repository</p>
          </div>
          <div className="flex items-center gap-4">
             <button 
                onClick={() => (window as any).openUploadModal()}
                className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-xs font-black hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center gap-2 active:scale-95"
             >
               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
               UPLOAD CODE
             </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
