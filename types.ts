
export interface Student {
  id: string;
  row: 'front' | 'middle' | 'back';
  engagementScore: number; // 0-100
  status: 'engaged' | 'distracted' | 'confused' | 'sleeping';
}

export interface ClassMetrics {
  timestamp: number;
  averageEngagement: number;
  frontRowAvg: number;
  middleRowAvg: number;
  backRowAvg: number;
}

export interface Quiz {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface Suggestion {
  id: string;
  type: 'alert' | 'strategy' | 'praise' | 'quiz';
  message: string;
  timestamp: Date;
  topicContext?: string;
  quiz?: Quiz; // Optional quiz content if type is 'quiz'
}

export interface ClassSession {
  isActive: boolean;
  topic: string;
  startTime: Date | null;
  metricsHistory: ClassMetrics[];
  suggestions: Suggestion[];
  notes?: string;
}
