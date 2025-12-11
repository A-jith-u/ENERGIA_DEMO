import { useState, useEffect } from 'react';
import { Zap, Activity, Gauge, TrendingUp, Server } from 'lucide-react';
import { Header } from '@/components/energia/Header';
import { StatsCard } from '@/components/energia/StatsCard';
import { RoomCard } from '@/components/energia/RoomCard';
import { PowerChart } from '@/components/energia/PowerChart';
import { ConnectionGuide } from '@/components/energia/ConnectionGuide';
import { useLatestReadings, useStats, useServerHealth } from '@/hooks/useEnergia';
import { fetchReadings, type SensorReading } from '@/lib/api';

export default function Dashboard() {
  const { isConnected } = useServerHealth();
  const { data: readings, loading: readingsLoading } = useLatestReadings();
  const { data: stats, loading: statsLoading } = useStats();
  const [chartData, setChartData] = useState<SensorReading[]>([]);

  // Fetch chart data
  useEffect(() => {
    if (isConnected) {
      fetchReadings({ hours: 1, limit: 100 })
        .then(setChartData)
        .catch(console.error);
    }
  }, [isConnected]);

  // Calculate total current power from all rooms
  const totalPower = readings.reduce((sum, r) => sum + (r.reading?.power || 0), 0);

  return (
    <div className="min-h-screen bg-background">
      {/* Background grid pattern */}
      <div className="fixed inset-0 grid-pattern opacity-30 pointer-events-none" />
      
      <Header />
      
      <main className="container relative px-4 py-6">
        {/* Page Title */}
        <div className="mb-8 animate-fade-in">
          <h2 className="font-display text-3xl font-bold tracking-tight text-foreground">
            Energy Dashboard
          </h2>
          <p className="mt-1 text-muted-foreground">
            Real-time power monitoring across GEC Idukki campus
          </p>
        </div>

        {/* Connection Guide when offline */}
        {!isConnected && (
          <div className="mb-6 animate-fade-in">
            <ConnectionGuide />
          </div>
        )}

        {/* Stats Grid */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="animate-fade-in" style={{ animationDelay: '0ms' }}>
            <StatsCard
              title="Total Power"
              value={totalPower.toFixed(0)}
              unit="W"
              icon={<Zap className="h-5 w-5" />}
              color="green"
            />
          </div>
          <div className="animate-fade-in" style={{ animationDelay: '50ms' }}>
            <StatsCard
              title="Active Devices"
              value={stats?.active_devices || 0}
              icon={<Server className="h-5 w-5" />}
              color="cyan"
            />
          </div>
          <div className="animate-fade-in" style={{ animationDelay: '100ms' }}>
            <StatsCard
              title="Avg Power Factor"
              value={stats?.average_power_factor?.toFixed(2) || '0.00'}
              icon={<Activity className="h-5 w-5" />}
              color="purple"
            />
          </div>
          <div className="animate-fade-in" style={{ animationDelay: '150ms' }}>
            <StatsCard
              title="Peak Power Today"
              value={stats?.peak_power_today?.toFixed(0) || '0'}
              unit="W"
              icon={<TrendingUp className="h-5 w-5" />}
              color="yellow"
            />
          </div>
        </div>

        {/* Power Chart */}
        {chartData.length > 0 && (
          <div className="mb-8 animate-fade-in" style={{ animationDelay: '200ms' }}>
            <PowerChart data={chartData} height={280} />
          </div>
        )}

        {/* Room Cards Grid */}
        <div className="mb-6">
          <h3 className="mb-4 font-display text-xl font-semibold text-foreground flex items-center gap-2">
            <Gauge className="h-5 w-5 text-primary" />
            Room Monitoring
          </h3>
          
          {readingsLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-64 animate-pulse rounded-xl bg-muted/30 border border-border/50"
                />
              ))}
            </div>
          ) : readings.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {readings.map((item, index) => (
                <div 
                  key={item.device.device_id} 
                  className="animate-fade-in"
                  style={{ animationDelay: `${250 + index * 50}ms` }}
                >
                  <RoomCard data={item} />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-border bg-card/50">
              <div className="text-center">
                <div className="mx-auto h-16 w-16 rounded-full bg-muted/50 flex items-center justify-center mb-4">
                  <Gauge className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-lg font-medium text-foreground">
                  No devices registered yet
                </p>
                <p className="mt-1 font-mono text-sm text-muted-foreground">
                  Connect ESP32 devices to start monitoring
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="mt-12 border-t border-border/50 pt-6 text-center">
          <p className="font-mono text-xs text-muted-foreground">
            <span className="text-primary">⚡</span> ENERGIA v1.0 • GEC Idukki Energy Management System
          </p>
        </footer>
      </main>
    </div>
  );
}
