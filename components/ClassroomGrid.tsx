import React from 'react';
import { Student } from '../types';
import { User, AlertCircle, Zap, Moon } from 'lucide-react';

interface ClassroomGridProps {
  students: Student[];
}

const ClassroomGrid: React.FC<ClassroomGridProps> = ({ students }) => {
  const getStatusColor = (score: number) => {
    if (score >= 80) return 'bg-green-500/20 border-green-500 text-green-400';
    if (score >= 50) return 'bg-yellow-500/20 border-yellow-500 text-yellow-400';
    return 'bg-red-500/20 border-red-500 text-red-400';
  };

  const getStatusIcon = (status: Student['status']) => {
    switch (status) {
      case 'engaged': return <Zap className="w-4 h-4" />;
      case 'distracted': return <AlertCircle className="w-4 h-4" />;
      case 'sleeping': return <Moon className="w-4 h-4" />;
      case 'confused': return <span className="text-lg font-bold leading-none">?</span>;
      default: return <User className="w-4 h-4" />;
    }
  };

  // Group by rows for layout
  const frontRow = students.filter(s => s.row === 'front');
  const middleRow = students.filter(s => s.row === 'middle');
  const backRow = students.filter(s => s.row === 'back');

  const Row = ({ label, items }: { label: string, items: Student[] }) => (
    <div className="mb-6">
      <div className="text-xs font-semibold text-slate-500 uppercase mb-2 tracking-wider flex items-center gap-2">
        {label} <div className="h-px bg-slate-700 flex-1"></div>
      </div>
      <div className="grid grid-cols-5 gap-3">
        {items.map((student) => (
          <div
            key={student.id}
            className={`
              relative p-3 rounded-xl border-2 transition-all duration-500 ease-in-out
              flex flex-col items-center justify-center gap-1
              ${getStatusColor(student.engagementScore)}
            `}
          >
            <div className="absolute top-1 right-1 opacity-50">
              {getStatusIcon(student.status)}
            </div>
            <div className="text-2xl font-bold font-mono">
              {student.engagementScore}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="p-6 bg-slate-800/50 rounded-2xl border border-slate-700 h-full overflow-y-auto">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <User className="w-5 h-5 text-blue-400" /> Live Classroom Map
      </h3>
      
      <div className="flex flex-col">
        {/* Podium / Teacher Area */}
        <div className="w-full bg-slate-700/30 rounded-lg p-2 mb-8 text-center text-slate-400 text-sm border border-dashed border-slate-600">
          Teacher Podium / Board
        </div>

        <Row label="Front Row" items={frontRow} />
        <Row label="Middle Row" items={middleRow} />
        <Row label="Back Row" items={backRow} />
      </div>
    </div>
  );
};

export default ClassroomGrid;
