
import React, { useState, useEffect, useMemo } from 'react';
import Layout from './components/Layout';
import CodeSnippetCard from './components/CodeSnippetCard';
import UploadModal from './components/UploadModal';
import { CodeSnippet, Subject } from './types';

const INITIAL_SNIPPETS: CodeSnippet[] = [
  {
    id: '1',
    title: 'Semantic Article Structure',
    description: 'Basic HTML5 boilerplate for a blog article with accessibility in mind.',
    code: `<article>\n  <header>\n    <h1>The Future of Web Dev</h1>\n    <p>Published: 2024</p>\n  </header>\n  <section>\n    <p>Semantic HTML is key to accessibility...</p>\n  </section>\n</article>`,
    subject: Subject.HTML,
    semester: 1,
    author: 'Admin',
    timestamp: Date.now() - 3600000,
    aiExplanation: 'Uses semantic HTML5 elements like <article>, <header>, and <section> for better SEO and assistive technology support.'
  },
  {
    id: '2',
    title: 'Modern Flexbox Grid',
    description: 'A robust 3-column grid system using CSS Flexbox.',
    code: `.grid-container {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 20px;\n}\n\n.grid-item {\n  flex: 1 1 calc(33.333% - 20px);\n  background: #f4f4f4;\n  padding: 2rem;\n}`,
    subject: Subject.CSS,
    semester: 2,
    author: 'Admin',
    timestamp: Date.now() - 7200000,
    aiExplanation: 'Leverages the gap property and flex-basis for a clean, responsive multi-column layout without floats.'
  },
  {
    id: '3',
    title: 'LocalStorage Dark Mode',
    description: 'Toggle dark mode and persist the user preference.',
    code: `const toggleBtn = document.querySelector('.toggle');\nconst currentTheme = localStorage.getItem('theme');\n\nif (currentTheme) {\n  document.body.classList.add(currentTheme);\n}\n\ntoggleBtn.addEventListener('click', () => {\n  document.body.classList.toggle('dark-mode');\n  const theme = document.body.classList.contains('dark-mode') ? 'dark-mode' : '';\n  localStorage.setItem('theme', theme);\n});`,
    subject: Subject.JAVASCRIPT,
    semester: 3,
    author: 'Admin',
    timestamp: Date.now() - 10800000,
    aiExplanation: 'Demonstrates event listeners, DOM class manipulation, and persistence using the Web Storage API.'
  }
];

const App: React.FC = () => {
  const [snippets, setSnippets] = useState<CodeSnippet[]>(() => {
    const saved = localStorage.getItem('web_code_snippets');
    return saved ? JSON.parse(saved) : INITIAL_SNIPPETS;
  });
  
  const [activeSubject, setActiveSubject] = useState<string>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    localStorage.setItem('web_code_snippets', JSON.stringify(snippets));
  }, [snippets]);

  useEffect(() => {
    (window as any).openUploadModal = () => setIsModalOpen(true);
  }, []);

  const filteredSnippets = useMemo(() => {
    return snippets.filter(s => {
      const matchesSubject = activeSubject === 'All' || s.subject === activeSubject;
      const matchesSearch = s.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           s.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           s.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSubject && matchesSearch;
    }).sort((a, b) => b.timestamp - a.timestamp);
  }, [snippets, activeSubject, searchQuery]);

  const handleUpload = (input: CodeSnippet | CodeSnippet[]) => {
    if (Array.isArray(input)) {
      setSnippets(prev => [...input, ...prev]);
    } else {
      setSnippets(prev => [input, ...prev]);
    }
  };

  return (
    <Layout activeSubject={activeSubject} onSelectSubject={setActiveSubject} subjects={Object.values(Subject)}>
      <div className="max-w-7xl mx-auto p-6">
        
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6 mb-10">
          <div className="flex flex-col">
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Web Code Hub</h2>
            <p className="text-sm text-gray-500 font-medium">Browse HTML, CSS and JavaScript pillars</p>
          </div>

          <div className="relative flex-1 w-full max-w-xl">
            <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            </span>
            <input
              type="text"
              placeholder="Search components or scripts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 bg-white border border-gray-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 outline-none text-sm font-medium shadow-sm transition-all"
            />
          </div>
        </div>

        {filteredSnippets.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 pb-12">
            {filteredSnippets.map(s => <CodeSnippetCard key={s.id} snippet={s} />)}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-32 text-center bg-white rounded-3xl border-2 border-dashed border-gray-100 shadow-sm">
            <div className="text-5xl mb-6">📂</div>
            <h3 className="text-2xl font-black text-gray-900 mb-2">No code snippets found</h3>
            <p className="text-gray-500 font-medium">Be the first to share your frontend logic!</p>
            <button onClick={() => setIsModalOpen(true)} className="mt-8 px-10 py-3 bg-indigo-600 text-white rounded-xl font-black shadow-lg hover:shadow-indigo-100 transition-all active:scale-95">
              UPLOAD NOW
            </button>
          </div>
        )}
      </div>

      <UploadModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onUpload={handleUpload} />
    </Layout>
  );
};

export default App;
