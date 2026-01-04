import { useState, useEffect } from 'react';
import { Zap, Activity, Gauge, TrendingUp, Server, Users, UserCheck, UserX } from 'lucide-react';
import { Header } from '@/components/energia/Header';
import { StatsCard } from '@/components/energia/StatsCard';
import { RoomCard } from '@/components/energia/RoomCard';
import { PowerChart, VoltageChart, CurrentChart } from '@/components/energia/PowerChart';
import { ConnectionGuide } from '@/components/energia/ConnectionGuide';
import { AlertBanner } from '@/components/energia/AlertBanner';
import { useLatestReadings, useStats, useServerHealth, useAlerts } from '@/hooks/useEnergia';
import { fetchReadings, type SensorReading } from '@/lib/api';

export default function Dashboard() {
  const { isConnected } = useServerHealth();
  const { data: readings, loading: readingsLoading } = useLatestReadings();
  const { data: stats, loading: statsLoading } = useStats();
  const { data: alertsData } = useAlerts();
  const [chartData, setChartData] = useState<SensorReading[]>([]);
  const presentCount = readings.filter((r) => r.reading?.human_detected === 1).length;
  const absentCount = readings.filter((r) => r.reading?.human_detected === 0).length;
  const unknownCount = readings.length - presentCount - absentCount;

  // Fetch chart data initially, when new readings arrive, and every minute
  useEffect(() => {
    if (!isConnected) return;

    const load = () =>
      fetchReadings({ hours: 1, limit: 100 })
        .then(setChartData)
        .catch(console.error);

    // immediate load on connect or new reading
    if (readings.length > 0) load();

    // periodic refresh every minute
    const intervalId = window.setInterval(load, 60_000);
    return () => window.clearInterval(intervalId);
  }, [isConnected, readings]);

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

        {/* Alert Banner */}
        {alertsData && alertsData.alert_count > 0 && (
          <AlertBanner alerts={alertsData.alerts} />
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

        {/* Human Detection Snapshot */}
        <div className="mb-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="animate-fade-in rounded-xl border border-border/60 bg-card p-5 shadow-sm" style={{ animationDelay: '180ms' }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Human Detection</p>
                <h4 className="font-display text-2xl font-semibold text-foreground mt-1">Live Presence</h4>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Users className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 divide-x divide-border/60 rounded-lg border border-border/60 bg-muted/30 text-center">
              <div className="p-3">
                <p className="text-xs text-muted-foreground">Present</p>
                <div className="mt-1 flex items-center justify-center gap-2 font-semibold text-foreground">
                  <UserCheck className="h-4 w-4 text-success" />
                  <span>{presentCount}</span>
                </div>
              </div>
              <div className="p-3">
                <p className="text-xs text-muted-foreground">Absent</p>
                <div className="mt-1 flex items-center justify-center gap-2 font-semibold text-foreground">
                  <UserX className="h-4 w-4 text-warning" />
                  <span>{absentCount}</span>
                </div>
              </div>
              <div className="p-3">
                <p className="text-xs text-muted-foreground">Unknown</p>
                <div className="mt-1 flex items-center justify-center gap-2 font-semibold text-foreground">
                  <Activity className="h-4 w-4 text-muted-foreground" />
                  <span>{unknownCount}</span>
                </div>
              </div>
            </div>

            {/* Per-room presence list */}
            <div className="mt-4 space-y-2 max-h-56 overflow-auto pr-1">
              {readings.length === 0 ? (
                <p className="text-sm text-muted-foreground">No rooms connected.</p>
              ) : (
                readings.map((r) => (
                  <div
                    key={r.device.device_id}
                    className="flex items-center justify-between rounded-lg border border-border/40 bg-background/60 px-3 py-2"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">{r.device.room_name}</p>
                      <p className="text-xs text-muted-foreground">{r.device.building} • {r.device.floor}</p>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      {r.reading?.human_detected === 1 ? (
                        <span className="flex items-center gap-1 rounded-full bg-success/10 px-2 py-1 text-success">
                          <UserCheck className="h-3 w-3" /> Present
                        </span>
                      ) : r.reading?.human_detected === 0 ? (
                        <span className="flex items-center gap-1 rounded-full bg-muted/40 px-2 py-1 text-muted-foreground">
                          <UserX className="h-3 w-3" /> Absent
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 rounded-full bg-muted/30 px-2 py-1 text-muted-foreground">
                          <Activity className="h-3 w-3" /> Unknown
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        {chartData.length > 0 && (
          <>
            {/* Power Chart */}
            <div className="mb-8 animate-fade-in" style={{ animationDelay: '200ms' }}>
              <PowerChart data={chartData} height={280} />
            </div>
            
            {/* Voltage and Current Charts */}
            <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="animate-fade-in" style={{ animationDelay: '250ms' }}>
                <VoltageChart data={chartData} height={280} />
              </div>
              <div className="animate-fade-in" style={{ animationDelay: '300ms' }}>
                <CurrentChart data={chartData} height={280} />
              </div>
            </div>
          </>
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
