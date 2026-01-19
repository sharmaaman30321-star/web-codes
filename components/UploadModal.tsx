
import React, { useState, useRef } from 'react';
import { Subject, CodeSnippet } from '../types';
import { analyzeCodeSnippet } from '../services/geminiService';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (snippet: CodeSnippet | CodeSnippet[]) => void;
}

interface PendingFile {
  name: string;
  content: string;
  subject: Subject;
  title: string;
}

const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, onUpload }) => {
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subject, setSubject] = useState<Subject>(Subject.HTML);
  const [semester, setSemester] = useState(1);
  const [author, setAuthor] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const detectSubject = (filename: string): Subject => {
    const ext = filename.split('.').pop()?.toLowerCase();
    if (ext === 'css') return Subject.CSS;
    if (['js', 'ts', 'jsx', 'tsx'].includes(ext || '')) return Subject.JAVASCRIPT;
    return Subject.HTML;
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const newPending: PendingFile[] = [];
    const readers = Array.from(files).map((file) => {
      return new Promise<void>((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const fileContent = e.target?.result as string;
          if (fileContent) {
            newPending.push({
              name: file.name,
              content: fileContent,
              subject: detectSubject(file.name),
              title: file.name.split('.')[0].replace(/_/g, ' '),
            });
          }
          resolve();
        };
        reader.readAsText(file);
      });
    });

    await Promise.all(readers);

    if (newPending.length === 1 && pendingFiles.length === 0) {
      const f = newPending[0];
      setContent(f.content);
      setTitle(f.title);
      setSubject(f.subject);
    } else if (newPending.length > 1) {
      setPendingFiles((prev) => [...prev, ...newPending]);
    }
  };

  const handleMagicFill = async () => {
    if (!content) return;
    setIsAnalyzing(true);
    try {
      const analysis = await analyzeCodeSnippet(content);
      setTitle(analysis.title);
      setSubject(analysis.subject);
      setDescription(analysis.explanation);
    } catch (err) {
      console.error(err);
      alert("AI Analysis failed. Please fill manually.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (pendingFiles.length > 0) {
      if (!author) return alert("Enter your name");
      const batch: CodeSnippet[] = pendingFiles.map((f) => ({
        id: Math.random().toString(36).substr(2, 9),
        code: f.content,
        title: f.title,
        description: `Web component file: ${f.name}`,
        subject: f.subject,
        semester,
        author,
        timestamp: Date.now(),
      }));
      onUpload(batch);
    } else {
      if (!content || !title || !author) return;
      onUpload({
        id: Math.random().toString(36).substr(2, 9),
        code: content,
        title,
        description,
        subject,
        semester,
        author,
        timestamp: Date.now(),
      } as CodeSnippet);
    }

    resetForm();
    onClose();
  };

  const resetForm = () => {
    setContent('');
    setTitle('');
    setDescription('');
    setAuthor('');
    setSemester(1);
    setSubject(Subject.HTML);
    setPendingFiles([]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-6xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">Upload Web Logic</h2>
            <p className="text-sm text-gray-500 font-medium">Add HTML snippets, CSS styles, or JavaScript logic</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors text-gray-400">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-8 bg-white">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7 flex flex-col space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl border bg-gray-50/50">
                <div className="flex gap-2">
                  <input type="file" ref={fileInputRef} onChange={(e) => handleFiles(e.target.files)} className="hidden" multiple accept=".html,.css,.js,.jsx,.tsx" />
                  <input type="file" ref={folderInputRef} onChange={(e) => handleFiles(e.target.files)} className="hidden" webkitdirectory="" directory="" />
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="bg-white px-4 py-2 rounded-xl border text-gray-700 text-xs font-bold shadow-sm hover:bg-gray-50">Select Files</button>
                  <button type="button" onClick={() => folderInputRef.current?.click()} className="bg-indigo-600 px-4 py-2 rounded-xl text-white text-xs font-bold shadow-sm hover:bg-indigo-700">Select Folder</button>
                </div>
                {pendingFiles.length === 0 && (
                  <button type="button" onClick={handleMagicFill} disabled={!content || isAnalyzing} className="text-indigo-700 bg-indigo-50 px-4 py-2 rounded-xl text-xs font-black transition-all disabled:opacity-50 tracking-wider uppercase">
                    {isAnalyzing ? 'Analyzing...' : '✨ Magic Categorize'}
                  </button>
                )}
              </div>

              {pendingFiles.length > 0 ? (
                <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 h-[400px] overflow-y-auto space-y-2">
                  {pendingFiles.map((f, i) => (
                    <div key={i} className="flex items-center justify-between bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded flex items-center justify-center text-[10px] font-black uppercase ${
                          f.subject === Subject.HTML ? 'bg-orange-50 text-orange-600' : 
                          f.subject === Subject.CSS ? 'bg-blue-50 text-blue-600' : 'bg-yellow-50 text-yellow-600'
                        }`}>{f.name.split('.').pop()}</div>
                        <p className="text-sm font-bold text-gray-800 truncate max-w-[200px]">{f.name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full h-[400px] p-6 bg-gray-900 text-gray-100 code-font text-sm rounded-2xl focus:ring-4 focus:ring-indigo-500/20 outline-none resize-none border border-gray-800 shadow-inner"
                  placeholder="// Paste your web code snippet here..."
                ></textarea>
              )}
            </div>

            <div className="lg:col-span-5 space-y-6">
              {pendingFiles.length === 0 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-black text-gray-400 mb-2 uppercase tracking-widest">Snippet Title</label>
                    <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="e.g. Header Animation" className="w-full px-5 py-3 rounded-xl border-2 border-gray-100 focus:border-indigo-500 outline-none font-medium" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-black text-gray-400 mb-2 uppercase tracking-widest">Pillar</label>
                      <select value={subject} onChange={(e) => setSubject(e.target.value as Subject)} className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 outline-none appearance-none bg-white font-bold text-indigo-600">
                        {Object.values(Subject).map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-black text-gray-400 mb-2 uppercase tracking-widest">Semester</label>
                      <select value={semester} onChange={(e) => setSemester(Number(e.target.value))} className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 outline-none font-medium bg-white">
                        {[1,2,3,4,5,6].map(num => <option key={num} value={num}>Sem {num}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-black text-gray-400 mb-2 uppercase tracking-widest">Implementation Details</label>
                    <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} placeholder="What does this snippet achieve?" className="w-full px-5 py-3 rounded-xl border-2 border-gray-100 outline-none resize-none text-sm font-medium"></textarea>
                  </div>
                </div>
              )}
              <div className="p-6 bg-gray-50 rounded-2xl border space-y-4">
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest">Developer</label>
                <input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} required placeholder="Your Full Name" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-4 outline-none font-black" />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-8 border-t">
            <button type="button" onClick={onClose} className="px-8 py-3 text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors">Discard</button>
            <button type="submit" className="px-12 py-4 bg-indigo-600 text-white rounded-2xl text-base font-black shadow-xl active:scale-95 transition-all shadow-indigo-100">
              {pendingFiles.length > 1 ? `Publish ${pendingFiles.length} Snippets` : `Publish Snippet`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadModal;
