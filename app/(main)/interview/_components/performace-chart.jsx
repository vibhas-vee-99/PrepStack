"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { format } from "date-fns";

export default function PerformanceChart({ assessments }) {
  const chartData = (assessments ?? []).map((assessment) => ({
    date: format(new Date(assessment.createdAt), "MMM dd HH:mm"),
    score: assessment.quizScore,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="gradient-title text-3xl md:text-4xl">
          Performance Trend
        </CardTitle>
        <CardDescription>Your quiz scores over time</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="chart-well surface-inset h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="score-shade" x1="0" y1="0" x2="0" y2="1">
                  <stop stopColor="var(--route-accent)" stopOpacity=".38" />
                  <stop offset="1" stopColor="var(--route-accent)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="4 6" />
              <XAxis tickLine={false} axisLine={false} dy={8} dataKey="date" />
              <YAxis width={46} tickLine={false} axisLine={false} unit="%" domain={[0, 100]} />
              <Tooltip cursor={{ strokeDasharray: "3 3" }}
                content={({ active, payload }) => {
                  if (active && payload?.length) {
                    return (
                      <div className="surface-elevated p-3">
                        <p className="text-sm font-medium">
                          Score: {payload[0].value}%
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {payload[0].payload.date}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                fill="url(#score-shade)"
                type="monotone"
                dataKey="score"
                stroke="var(--route-accent)"
                strokeWidth={2}
                dot={{ r: 5, fill: "var(--route-accent)", stroke: "var(--background)" }}
                activeDot={{ r: 6 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}