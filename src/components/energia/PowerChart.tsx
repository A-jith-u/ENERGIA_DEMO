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
    // Sort by timestamp ascending (oldest to newest) so new readings appear on right
    return [...data]
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
      .map((reading) => ({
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
      <div className="overflow-x-auto overflow-y-hidden">
        <div style={{ minWidth: Math.max(800, chartData.length * 12) }}>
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
                label={{ value: 'Time', position: 'insideBottom', offset: -5, fill: 'hsl(220, 10%, 55%)', fontSize: 12 }}
              />
              <YAxis 
                stroke="hsl(220, 10%, 55%)"
                fontSize={12}
                fontFamily="JetBrains Mono"
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value}W`}
                label={{ value: 'Power (W)', angle: -90, position: 'insideLeft', fill: 'hsl(220, 10%, 55%)', fontSize: 12 }}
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
      </div>
    </div>
  );
}

interface VoltageChartProps {
  data: SensorReading[];
  height?: number;
}

export function VoltageChart({ data, height = 280 }: VoltageChartProps) {
  const chartData = useMemo(() => {
    // Sort by timestamp ascending (oldest to newest) so new readings appear on right
    return [...data]
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
      .map((reading) => ({
        time: format(new Date(reading.created_at), 'HH:mm'),
        voltage: reading.voltage,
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
        Voltage Trend
      </h3>
      <div className="overflow-x-auto overflow-y-hidden">
        <div style={{ minWidth: Math.max(800, chartData.length * 12) }}>
          <ResponsiveContainer width="100%" height={height}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="voltageGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(190, 90%, 50%)" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="hsl(190, 90%, 50%)" stopOpacity={0} />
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
                label={{ value: 'Time', position: 'insideBottom', offset: -5, fill: 'hsl(220, 10%, 55%)', fontSize: 12 }}
              />
              <YAxis 
                stroke="hsl(220, 10%, 55%)"
                fontSize={12}
                fontFamily="JetBrains Mono"
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value}V`}
                domain={[0, 250]}
                label={{ value: 'Voltage (V)', angle: -90, position: 'insideLeft', fill: 'hsl(220, 10%, 55%)', fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(220, 25%, 9%)',
                  border: '1px solid hsl(220, 20%, 16%)',
                  borderRadius: '8px',
                  fontFamily: 'Space Grotesk',
                }}
                labelStyle={{ color: 'hsl(210, 20%, 95%)' }}
                itemStyle={{ color: 'hsl(190, 90%, 50%)' }}
                formatter={(value: number) => [`${value.toFixed(2)}V`, 'Voltage']}
              />
              <Area
                type="monotone"
                dataKey="voltage"
                stroke="hsl(190, 90%, 50%)"
                strokeWidth={2}
                fill="url(#voltageGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

interface CurrentChartProps {
  data: SensorReading[];
  height?: number;
}

export function CurrentChart({ data, height = 280 }: CurrentChartProps) {
  const chartData = useMemo(() => {
    // Sort by timestamp ascending (oldest to newest) so new readings appear on right
    return [...data]
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
      .map((reading) => ({
        time: format(new Date(reading.created_at), 'HH:mm'),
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
        Current Trend
      </h3>
      <div className="overflow-x-auto overflow-y-hidden">
        <div style={{ minWidth: Math.max(800, chartData.length * 12) }}>
          <ResponsiveContainer width="100%" height={height}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="currentGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(38, 92%, 50%)" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="hsl(38, 92%, 50%)" stopOpacity={0} />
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
                label={{ value: 'Time', position: 'insideBottom', offset: -5, fill: 'hsl(220, 10%, 55%)', fontSize: 12 }}
              />
              <YAxis 
                stroke="hsl(220, 10%, 55%)"
                fontSize={12}
                fontFamily="JetBrains Mono"
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value}A`}
                label={{ value: 'Current (A)', angle: -90, position: 'insideLeft', fill: 'hsl(220, 10%, 55%)', fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(220, 25%, 9%)',
                  border: '1px solid hsl(220, 20%, 16%)',
                  borderRadius: '8px',
                  fontFamily: 'Space Grotesk',
                }}
                labelStyle={{ color: 'hsl(210, 20%, 95%)' }}
                itemStyle={{ color: 'hsl(38, 92%, 50%)' }}
                formatter={(value: number) => [`${value.toFixed(2)}A`, 'Current']}
              />
              <Area
                type="monotone"
                dataKey="current"
                stroke="hsl(38, 92%, 50%)"
                strokeWidth={2}
                fill="url(#currentGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

interface MultiLineChartProps {
  data: SensorReading[];
  height?: number;
}

export function MultiLineChart({ data, height = 300 }: MultiLineChartProps) {
  const chartData = useMemo(() => {
    // Sort by timestamp ascending (oldest to newest) so new readings appear on right
    return [...data]
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
      .map((reading) => ({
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
      <div className="overflow-x-auto overflow-y-hidden">
        <div style={{ minWidth: Math.max(800, chartData.length * 12) }}>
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
                label={{ value: 'Time', position: 'insideBottom', offset: -5, fill: 'hsl(220, 10%, 55%)', fontSize: 12 }}
              />
              <YAxis 
                stroke="hsl(220, 10%, 55%)"
                fontSize={12}
                fontFamily="JetBrains Mono"
                tickLine={false}
                axisLine={false}
                label={{ value: 'Value', angle: -90, position: 'insideLeft', fill: 'hsl(220, 10%, 55%)', fontSize: 12 }}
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
        </div>
      </div>
      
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
          <div className="h-3 w-3 rounded-full bg-[hsl(270_70%_55%)]" />
          <span className="font-mono text-xs text-muted-foreground">Power Factor</span>
        </div>
      </div>
    </div>
  );
}
