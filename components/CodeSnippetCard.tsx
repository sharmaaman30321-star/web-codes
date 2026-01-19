
import React, { useState } from 'react';
import { CodeSnippet } from '../types';
import { explainCodeOnly } from '../services/geminiService';

interface CodeSnippetCardProps {
  snippet: CodeSnippet;
}

const CodeSnippetCard: React.FC<CodeSnippetCardProps> = ({ snippet }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [explanation, setExplanation] = useState(snippet.aiExplanation || '');
  const [isExplaining, setIsExplaining] = useState(false);

  const handleExplain = async () => {
    if (explanation) return;
    setIsExplaining(true);
    try {
      const result = await explainCodeOnly(snippet.code);
      setExplanation(result);
    } catch (err) {
      console.error(err);
      setExplanation("Failed to get explanation.");
    } finally {
      setIsExplaining(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col">
      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <span className="px-2 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-bold uppercase rounded-md">
            {snippet.subject}
          </span>
          <span className="text-xs text-gray-400">Sem {snippet.semester}</span>
        </div>
        <h3 className="text-lg font-bold text-gray-900 mb-1">{snippet.title}</h3>
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{snippet.description}</p>
        
        <div className="relative">
          <pre className={`code-font text-sm bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto ${!isExpanded ? 'max-h-48' : ''}`}>
            <code>{snippet.code}</code>
          </pre>
          {!isExpanded && (
            <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-gray-900 to-transparent flex items-end justify-center pb-2">
              <button 
                onClick={() => setIsExpanded(true)}
                className="text-xs text-indigo-300 hover:text-white font-medium"
              >
                Show More
              </button>
            </div>
          )}
          {isExpanded && (
             <button 
                onClick={() => setIsExpanded(false)}
                className="mt-2 text-xs text-gray-500 hover:text-indigo-600 font-medium"
             >
               Show Less
             </button>
          )}
        </div>
      </div>

      <div className="border-t border-gray-100 p-4 bg-gray-50">
        {!explanation && !isExplaining ? (
          <button 
            onClick={handleExplain}
            className="w-full flex items-center justify-center gap-2 py-2 text-sm text-indigo-600 font-semibold border border-indigo-200 rounded-lg hover:bg-indigo-50 transition-colors"
          >
            <span className="text-lg">✨</span> Explain with AI
          </button>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-600">
               <span>✨ AI EXPLANATION</span>
               {isExplaining && (
                 <div className="flex gap-1">
                   <div className="w-1 h-1 bg-indigo-600 rounded-full animate-bounce"></div>
                   <div className="w-1 h-1 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                   <div className="w-1 h-1 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                 </div>
               )}
            </div>
            {explanation && (
              <div className="text-sm text-gray-700 bg-white p-3 rounded-md border border-gray-100 leading-relaxed italic">
                {explanation}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="px-5 py-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
        <span>By {snippet.author}</span>
        <span>{new Date(snippet.timestamp).toLocaleDateString()}</span>
      </div>
    </div>
  );
};

export default CodeSnippetCard;
