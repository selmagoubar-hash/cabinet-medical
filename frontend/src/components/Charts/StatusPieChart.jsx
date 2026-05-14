import React from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

const defaultData = [
  { name: 'Confirmés', value: 58, color: '#22C55E' },
  { name: 'En attente', value: 22, color: '#F59E0B' },
  { name: 'Annulés', value: 8, color: '#EF4444' },
];

export default function StatusPieChart({ data = defaultData }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={62} outerRadius={96} paddingAngle={4}>
            {data.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
          </Pie>
          <Tooltip contentStyle={{ border: '0', borderRadius: 12, boxShadow: '0 12px 30px rgba(15,23,42,.12)' }} />
        </PieChart>
      </ResponsiveContainer>
      <div className="mt-2 flex flex-wrap justify-center gap-3 text-xs font-medium text-text-secondary">
        {data.map((item) => (
          <span key={item.name} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
            {item.name}
          </span>
        ))}
      </div>
    </div>
  );
}
