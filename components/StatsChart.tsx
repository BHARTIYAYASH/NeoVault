import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Credential } from '../types';
import { checkPasswordStrength } from '../services/crypto';

interface StatsChartProps {
  credentials: Credential[];
}

const StatsChart: React.FC<StatsChartProps> = ({ credentials }) => {
  const data = React.useMemo(() => {
    const stats = { Weak: 0, Medium: 0, Strong: 0 };
    credentials.forEach(c => {
      const strength = checkPasswordStrength(c.password);
      stats[strength]++;
    });
    return [
      { name: 'Strong', value: stats.Strong, color: '#23A094' },
      { name: 'Medium', value: stats.Medium, color: '#FFC900' },
      { name: 'Weak', value: stats.Weak, color: '#FF90E8' },
    ].filter(d => d.value > 0);
  }, [credentials]);

  if (credentials.length === 0) {
    return (
      <div className="h-48 flex flex-col items-center justify-center border-2 border-black border-dashed bg-gray-50">
        <p className="text-gray-600 font-bold uppercase tracking-widest text-sm">No Data</p>
        <p className="text-xs text-gray-800 font-medium">Add credentials to see analytics</p>
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
            stroke="0"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} stroke="black" strokeWidth={2} />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#fff',
              border: '2px solid black', 
              boxShadow: '4px 4px 0px 0px rgba(0,0,0,1)',
              borderRadius: '0px',
              fontWeight: 'bold',
              fontSize: '14px',
              padding: '8px 12px'
            }} 
            itemStyle={{ color: '#000' }}
            cursor={false}
          />
          <Legend 
            iconType="square" 
            layout="horizontal" 
            verticalAlign="bottom" 
            wrapperStyle={{ paddingTop: '10px', fontSize: '12px', fontWeight: 'bold' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default StatsChart;