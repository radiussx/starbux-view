"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export default function PullChart({
  data,
}: {
  data: {
    name: string;
    pulls: number;
  }[];
}) {
  return (
    <div className="h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis
            dataKey="name"
            angle={-25}
            textAnchor="end"
            interval={0}
            height={90}
          />

          <YAxis />

          <Tooltip />

          <Bar
            dataKey="pulls"
            fill="#006241"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}