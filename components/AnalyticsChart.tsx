import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ClassMetrics } from '../types';

interface AnalyticsChartProps {
  data: ClassMetrics[];
}

const AnalyticsChart: React.FC<AnalyticsChartProps> = ({ data }) => {
  // Format timestamp for X-axis
  const formattedData = data.slice(-20).map(item => ({
    ...item,
    time: new Date(item.timestamp).toLocaleTimeString([], { minute: '2-digit', second: '2-digit' }),
  }));

  return (
    <div className="h-64 w-full bg-slate-800/50 rounded-2xl border border-slate-700 p-4">
      <h3 className="text-sm font-semibold text-slate-300 mb-4">Engagement Trends</h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={formattedData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis 
            dataKey="time" 
            stroke="#94a3b8" 
            fontSize={12} 
            tickMargin={10}
          />
          <YAxis 
            domain={[0, 100]} 
            stroke="#94a3b8" 
            fontSize={12}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
            itemStyle={{ color: '#f8fafc' }}
          />
          <Line 
            type="monotone" 
            dataKey="averageEngagement" 
            stroke="#3b82f6" 
            strokeWidth={3} 
            name="Avg Engagement"
            dot={false}
          />
          <Line 
            type="monotone" 
            dataKey="backRowAvg" 
            stroke="#ef4444" 
            strokeWidth={2} 
            strokeDasharray="5 5" 
            name="Back Row"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AnalyticsChart;
