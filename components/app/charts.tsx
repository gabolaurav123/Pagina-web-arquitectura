"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const colors = ["#22d3ee", "#4ade80", "#f59e0b", "#f87171", "#a3e635"];

export function CostDistributionChart({ data }: { data: Array<{ name: string; value: number }> }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <PieChart>
          <Pie data={data} innerRadius={68} outerRadius={104} paddingAngle={3} dataKey="value">
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={colors[index % colors.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ background: "#0a0d0a", border: "1px solid rgba(255,255,255,.12)", borderRadius: 8 }}
            itemStyle={{ color: "#f5f7f2" }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ActivityBarChart({ data }: { data: Array<{ name: string; value: number }> }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <BarChart data={data}>
          <CartesianGrid stroke="rgba(255,255,255,.08)" vertical={false} />
          <XAxis dataKey="name" stroke="#9ba79a" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke="#9ba79a" fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{ background: "#0a0d0a", border: "1px solid rgba(255,255,255,.12)", borderRadius: 8 }}
            itemStyle={{ color: "#f5f7f2" }}
          />
          <Bar dataKey="value" fill="#22d3ee" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TrendChart({ data }: { data: Array<{ name: string; value: number }> }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <LineChart data={data}>
          <CartesianGrid stroke="rgba(255,255,255,.08)" vertical={false} />
          <XAxis dataKey="name" stroke="#9ba79a" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke="#9ba79a" fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{ background: "#0a0d0a", border: "1px solid rgba(255,255,255,.12)", borderRadius: 8 }}
            itemStyle={{ color: "#f5f7f2" }}
          />
          <Line type="monotone" dataKey="value" stroke="#4ade80" strokeWidth={3} dot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
