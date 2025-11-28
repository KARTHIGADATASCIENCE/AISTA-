
import React, { useState, useRef } from 'react';
import { Play, Square, BookOpen, BrainCircuit, Download, RefreshCw } from 'lucide-react';
import ClassroomGrid from './components/ClassroomGrid';
import AnalyticsChart from './components/AnalyticsChart';
import SuggestionsPanel from './components/SuggestionsPanel';
import VideoMonitor from './components/VideoMonitor';
import { Student, ClassMetrics, Suggestion } from './types';
import { analyzeClassroomFrame, generateSessionNotes } from './services/geminiService';
import ReactMarkdown from 'react-markdown';

const App: React.FC = () => {
  // Application State
  const [topic, setTopic] = useState('Introduction to Physics');
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [videoMode, setVideoMode] = useState<'camera' | 'upload'>('camera');
  
  // Data State
  const [students, setStudents] = useState<Student[]>([]);
  const [metricsHistory, setMetricsHistory] = useState<ClassMetrics[]>([]);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [generatedNotes, setGeneratedNotes] = useState<string | null>(null);
  const [isGeneratingNotes, setIsGeneratingNotes] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);

  // When the VideoMonitor captures a frame, we analyze it
  const handleFrameCapture = async (base64Image: string) => {
    if (!isSessionActive) return;

    // Call Gemini Vision
    const { metrics, suggestion } = await analyzeClassroomFrame(base64Image, topic);

    // Update Metrics
    setMetricsHistory(prev => [...prev.slice(-50), metrics]);

    // Update Students (Visual mapping from metrics to grid)
    updateStudentGrid(metrics);

    // Add suggestion if it exists
    if (suggestion) {
      setSuggestions(prev => [...prev, suggestion]);
    }
  };

  // Maps the aggregate row metrics to individual student "seats" for the UI grid
  const updateStudentGrid = (metrics: ClassMetrics) => {
    const generateRowStudents = (rowName: 'front' | 'middle' | 'back', score: number): Student[] => {
      return Array.from({ length: 5 }).map((_, i) => {
        // Add some random variance to individual seats so it doesn't look robotic
        const variance = Math.floor(Math.random() * 20) - 10;
        const individualScore = Math.max(0, Math.min(100, score + variance));
        
        let status: Student['status'] = 'engaged';
        if (individualScore < 40) status = 'sleeping';
        else if (individualScore < 60) status = 'distracted';
        else if (individualScore < 70) status = 'confused';

        return {
          id: `${rowName}-${i}`,
          row: rowName,
          engagementScore: individualScore,
          status: status
        };
      });
    };

    const front = generateRowStudents('front', metrics.frontRowAvg);
    const middle = generateRowStudents('middle', metrics.middleRowAvg);
    const back = generateRowStudents('back', metrics.backRowAvg);

    setStudents([...front, ...middle, ...back]);
  };

  // Session Control
  const toggleSession = () => {
    if (isSessionActive) {
      // Stop Session
      setIsSessionActive(false);
      handleGenerateNotes();
    } else {
      // Start Session
      setStartTime(new Date());
      setMetricsHistory([]);
      setSuggestions([]);
      setGeneratedNotes(null);
      setIsSessionActive(true);
    }
  };

  const handleGenerateNotes = async () => {
    setIsGeneratingNotes(true);
    const duration = startTime ? (new Date().getTime() - startTime.getTime()) / 60000 : 0;
    const notes = await generateSessionNotes(topic, metricsHistory, duration);
    setGeneratedNotes(notes);
    setIsGeneratingNotes(false);
  };

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-100 font-sans overflow-hidden">
      {/* Header */}
      <header className="h-16 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-900/50 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <BrainCircuit className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">ClassSense AI <span className="text-xs font-normal text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full ml-2">Video Monitor</span></h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-slate-800 rounded-lg px-3 py-1.5 border border-slate-700">
            <BookOpen className="w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Current Topic..."
              className="bg-transparent border-none focus:outline-none text-sm w-48 text-slate-200 placeholder-slate-500"
              disabled={isSessionActive}
            />
          </div>

          <button
            onClick={toggleSession}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all
              ${isSessionActive 
                ? 'bg-red-500 hover:bg-red-600 text-white shadow-[0_0_15px_rgba(239,68,68,0.5)]' 
                : 'bg-green-600 hover:bg-green-700 text-white shadow-[0_0_15px_rgba(34,197,94,0.5)]'}
            `}
          >
            {isSessionActive ? <><Square className="w-4 h-4 fill-current" /> End Class</> : <><Play className="w-4 h-4 fill-current" /> Start Class</>}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* Left Column: Visualization & Stats */}
        <div className="flex-1 flex flex-col p-6 gap-6 overflow-y-auto">
          
          {/* Top Row: Video & Grid */}
          <div className="grid grid-cols-2 gap-6 min-h-[400px]">
            {/* Video Input */}
            <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-xl">
               <VideoMonitor 
                  isActive={isSessionActive} 
                  onFrameCapture={handleFrameCapture} 
                  mode={videoMode}
                  setMode={setVideoMode}
               />
            </div>

            {/* Visualizer Grid */}
            <div className="relative">
              <div className="absolute top-0 right-0 z-10 p-4 pointer-events-none">
                 {metricsHistory.length > 0 && (
                   <div className="bg-slate-900/80 backdrop-blur border border-slate-700 p-2 rounded-lg text-xs font-mono">
                      Avg Score: <span className={metricsHistory[metricsHistory.length-1].averageEngagement > 60 ? "text-green-400" : "text-red-400"}>
                        {Math.round(metricsHistory[metricsHistory.length-1].averageEngagement)}%
                      </span>
                   </div>
                 )}
              </div>
              <ClassroomGrid students={students} />
            </div>
          </div>

          {/* Bottom Row: Stats & Charts */}
          <div className="grid grid-cols-3 gap-6 flex-1 min-h-[200px]">
             {/* Quick Stats Bar */}
            <div className="col-span-1 flex flex-col gap-4">
              <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700 flex flex-col items-center justify-center flex-1">
                 <span className="text-slate-400 text-sm font-medium mb-2">Class Engagement</span>
                 <div className="text-5xl font-bold text-white tracking-tighter">
                   {metricsHistory.length > 0 ? Math.round(metricsHistory[metricsHistory.length-1].averageEngagement) : 0}%
                 </div>
                 <div className={`text-xs mt-2 font-medium ${
                   (metricsHistory[metricsHistory.length-1]?.averageEngagement || 0) > 75 ? 'text-green-400' : 'text-amber-400'
                 }`}>
                   {(metricsHistory[metricsHistory.length-1]?.averageEngagement || 0) > 75 ? 'Optimal Level' : 'Attention Needed'}
                 </div>
              </div>
              <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700 flex-1">
                 <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-4">Zone Analysis</h3>
                 {metricsHistory.length > 0 && (
                   <div className="space-y-3 w-full">
                     {[
                       { label: 'Front', val: metricsHistory[metricsHistory.length-1].frontRowAvg },
                       { label: 'Middle', val: metricsHistory[metricsHistory.length-1].middleRowAvg },
                       { label: 'Back', val: metricsHistory[metricsHistory.length-1].backRowAvg },
                     ].map((z) => (
                       <div key={z.label} className="flex items-center gap-3">
                         <span className="text-xs text-slate-300 w-12">{z.label}</span>
                         <div className="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden">
                           <div 
                              className={`h-full rounded-full transition-all duration-1000 ${z.val < 60 ? 'bg-red-500' : 'bg-blue-500'}`} 
                              style={{ width: `${z.val}%` }}
                           />
                         </div>
                         <span className="text-xs font-mono text-slate-400">{Math.round(z.val)}%</span>
                       </div>
                     ))}
                   </div>
                 )}
              </div>
            </div>

            {/* Chart */}
            <div className="col-span-2">
              <AnalyticsChart data={metricsHistory} />
            </div>
          </div>

        </div>

        {/* Right Column: AI Assistant */}
        <SuggestionsPanel suggestions={suggestions} />

      </div>

      {/* Note Generation Overlay */}
      {(!isSessionActive && (generatedNotes || isGeneratingNotes)) && (
        <div className="absolute inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-12">
          <div className="bg-slate-900 w-full max-w-4xl h-full max-h-[85vh] rounded-2xl border border-slate-700 shadow-2xl flex flex-col overflow-hidden">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-800/50">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Download className="w-5 h-5 text-blue-400" /> Session Notes
              </h2>
              <button 
                onClick={() => setGeneratedNotes(null)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                Close
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-8 prose prose-invert prose-blue max-w-none">
              {isGeneratingNotes ? (
                <div className="flex flex-col items-center justify-center h-64 gap-4">
                  <RefreshCw className="w-10 h-10 text-blue-500 animate-spin" />
                  <p className="text-slate-300 animate-pulse">Compiling session insights and engagement data...</p>
                </div>
              ) : (
                <ReactMarkdown>{generatedNotes || ''}</ReactMarkdown>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
