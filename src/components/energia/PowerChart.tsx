import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import type { SensorReading } from '@/lib/api';
import { format } from 'date-fns';

interface PowerChartProps {
  data: SensorReading[];
  height?: number;
}

export function PowerChart({ data, height = 300 }: PowerChartProps) {
  const chartData = useMemo(() => {
    return data.map((reading) => ({
      time: format(new Date(reading.created_at), 'HH:mm'),
      power: reading.power,
      voltage: reading.voltage,
      current: reading.current,
    }));
  }, [data]);

  if (chartData.length === 0) {
    return (
      <div 
        className="flex items-center justify-center rounded-xl border border-border/50 bg-card"
        style={{ height }}
      >
        <p className="font-mono text-sm text-muted-foreground">
          No chart data available
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border/50 bg-card p-4">
      <h3 className="mb-4 font-display text-lg font-semibold text-foreground">
        Power Consumption Trend
      </h3>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="powerGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(160, 84%, 45%)" stopOpacity={0.4} />
              <stop offset="95%" stopColor="hsl(160, 84%, 45%)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid 
            strokeDasharray="3 3" 
            stroke="hsl(220, 20%, 20%)" 
            vertical={false}
          />
          <XAxis 
            dataKey="time" 
            stroke="hsl(220, 10%, 55%)"
            fontSize={12}
            fontFamily="JetBrains Mono"
            tickLine={false}
          />
          <YAxis 
            stroke="hsl(220, 10%, 55%)"
            fontSize={12}
            fontFamily="JetBrains Mono"
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `${value}W`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(220, 25%, 9%)',
              border: '1px solid hsl(220, 20%, 16%)',
              borderRadius: '8px',
              fontFamily: 'Space Grotesk',
            }}
            labelStyle={{ color: 'hsl(210, 20%, 95%)' }}
            itemStyle={{ color: 'hsl(160, 84%, 45%)' }}
          />
          <Area
            type="monotone"
            dataKey="power"
            stroke="hsl(160, 84%, 45%)"
            strokeWidth={2}
            fill="url(#powerGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

interface MultiLineChartProps {
  data: SensorReading[];
  height?: number;
}

export function MultiLineChart({ data, height = 300 }: MultiLineChartProps) {
  const chartData = useMemo(() => {
    return data.map((reading) => ({
      time: format(new Date(reading.created_at), 'HH:mm'),
      voltage: reading.voltage,
      current: reading.current * 10, // Scale for visibility
      pf: reading.power_factor * 100,
    }));
  }, [data]);

  if (chartData.length === 0) {
    return (
      <div 
        className="flex items-center justify-center rounded-xl border border-border/50 bg-card"
        style={{ height }}
      >
        <p className="font-mono text-sm text-muted-foreground">
          No chart data available
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border/50 bg-card p-4">
      <h3 className="mb-4 font-display text-lg font-semibold text-foreground">
        Electrical Parameters
      </h3>
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={chartData}>
          <CartesianGrid 
            strokeDasharray="3 3" 
            stroke="hsl(220, 20%, 20%)" 
            vertical={false}
          />
          <XAxis 
            dataKey="time" 
            stroke="hsl(220, 10%, 55%)"
            fontSize={12}
            fontFamily="JetBrains Mono"
            tickLine={false}
          />
          <YAxis 
            stroke="hsl(220, 10%, 55%)"
            fontSize={12}
            fontFamily="JetBrains Mono"
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(220, 25%, 9%)',
              border: '1px solid hsl(220, 20%, 16%)',
              borderRadius: '8px',
              fontFamily: 'Space Grotesk',
            }}
            labelStyle={{ color: 'hsl(210, 20%, 95%)' }}
          />
          <Line
            type="monotone"
            dataKey="voltage"
            stroke="hsl(190, 90%, 50%)"
            strokeWidth={2}
            dot={false}
            name="Voltage (V)"
          />
          <Line
            type="monotone"
            dataKey="current"
            stroke="hsl(38, 92%, 50%)"
            strokeWidth={2}
            dot={false}
            name="Current (×10 A)"
          />
          <Line
            type="monotone"
            dataKey="pf"
            stroke="hsl(270, 70%, 55%)"
            strokeWidth={2}
            dot={false}
            name="PF (%)"
          />
        </LineChart>
      </ResponsiveContainer>
      
      {/* Legend */}
      <div className="mt-4 flex items-center justify-center gap-6">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-accent" />
          <span className="font-mono text-xs text-muted-foreground">Voltage</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-warning" />
          <span className="font-mono text-xs text-muted-foreground">Current</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-[hsl(270,70%,55%)]" />
          <span className="font-mono text-xs text-muted-foreground">Power Factor</span>
        </div>
      </div>
    </div>
  );
}
