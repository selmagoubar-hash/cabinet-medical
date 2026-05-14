import React from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const defaultData = [
  { month: 'Jan', consultations: 24 },
  { month: 'Fév', consultations: 31 },
  { month: 'Mar', consultations: 28 },
  { month: 'Avr', consultations: 36 },
  { month: 'Mai', consultations: 42 },
  { month: 'Juin', consultations: 39 },
];

export default function ActivityChart({ data = defaultData }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
          <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} dy={10} />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
          <Tooltip cursor={{ fill: '#F5F8FC' }} contentStyle={{ border: '0', borderRadius: 12, boxShadow: '0 12px 30px rgba(15,23,42,.12)' }} />
          <Bar dataKey="consultations" fill="#1E88E5" radius={[8, 8, 0, 0]} barSize={36} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
