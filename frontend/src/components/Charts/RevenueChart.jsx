import React from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const defaultData = [
  { month: 'Jan', revenus: 6200 },
  { month: 'Fév', revenus: 7800 },
  { month: 'Mar', revenus: 6900 },
  { month: 'Avr', revenus: 9100 },
  { month: 'Mai', revenus: 10400 },
  { month: 'Juin', revenus: 11800 },
];

export default function RevenueChart({ data = defaultData }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
          <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} dy={10} />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
          <Tooltip formatter={(value) => [`${value} DH`, 'Revenus']} contentStyle={{ border: '0', borderRadius: 12, boxShadow: '0 12px 30px rgba(15,23,42,.12)' }} />
          <Line type="monotone" dataKey="revenus" stroke="#43A047" strokeWidth={3} dot={{ r: 4, fill: '#43A047' }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
