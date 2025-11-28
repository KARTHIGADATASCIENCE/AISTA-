
import React, { useEffect, useRef } from 'react';
import { Suggestion } from '../types';
import { Lightbulb, AlertTriangle, Trophy, BrainCircuit, CheckCircle2 } from 'lucide-react';

interface SuggestionsPanelProps {
  suggestions: Suggestion[];
}

const SuggestionsPanel: React.FC<SuggestionsPanelProps> = ({ suggestions }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [suggestions]);

  const getIcon = (type: Suggestion['type']) => {
    switch (type) {
      case 'alert': return <AlertTriangle className="w-5 h-5 text-red-400" />;
      case 'strategy': return <Lightbulb className="w-5 h-5 text-yellow-400" />;
      case 'praise': return <Trophy className="w-5 h-5 text-green-400" />;
      case 'quiz': return <BrainCircuit className="w-5 h-5 text-purple-400" />;
    }
  };

  const getBg = (type: Suggestion['type']) => {
    switch (type) {
      case 'alert': return 'bg-red-900/20 border-red-800';
      case 'strategy': return 'bg-yellow-900/20 border-yellow-800';
      case 'praise': return 'bg-green-900/20 border-green-800';
      case 'quiz': return 'bg-purple-900/20 border-purple-800';
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 border-l border-slate-800 w-96 shrink-0">
      <div className="p-4 border-b border-slate-800">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></div>
          AI Teacher Assistant
        </h2>
        <p className="text-xs text-slate-400 mt-1">Real-time pedagogical support & quizzes</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {suggestions.length === 0 && (
          <div className="text-center mt-10 text-slate-500">
            <Lightbulb className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p className="text-sm">Start the video monitor to receive live insights.</p>
          </div>
        )}

        {suggestions.map((suggestion) => (
          <div 
            key={suggestion.id} 
            className={`p-4 rounded-xl border ${getBg(suggestion.type)} animate-fade-in-up`}
          >
            <div className="flex items-start gap-3">
              <div className="shrink-0 mt-0.5">{getIcon(suggestion.type)}</div>
              <div className="flex-1">
                <p className="text-sm font-bold text-slate-200 leading-snug mb-1">
                  {suggestion.type === 'quiz' ? 'Engagement Check: Quick Quiz!' : suggestion.message}
                </p>
                
                {suggestion.type === 'quiz' && suggestion.quiz && (
                  <div className="mt-3 bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
                    <p className="text-sm text-slate-300 italic mb-2">"{suggestion.quiz.question}"</p>
                    <div className="space-y-1">
                      {suggestion.quiz.options.map((opt, i) => (
                        <div key={i} className={`text-xs px-2 py-1 rounded ${opt === suggestion.quiz?.correctAnswer ? 'bg-green-500/20 text-green-300 border border-green-500/30' : 'bg-slate-800 text-slate-400'}`}>
                          {opt}
                        </div>
                      ))}
                    </div>
                    <div className="mt-2 text-[10px] text-slate-500 border-t border-slate-700/50 pt-2">
                      <span className="font-bold text-purple-400">Why?</span> {suggestion.quiz.explanation}
                    </div>
                  </div>
                )}

                <div className="mt-2 flex items-center justify-between">
                  <span className="text-[10px] text-slate-500 font-mono uppercase">
                    {suggestion.type}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    {suggestion.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export default SuggestionsPanel;
