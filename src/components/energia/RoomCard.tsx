import { Zap, Thermometer, Activity, MapPin, Clock, User, UserX } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { DeviceWithReading } from '@/lib/api';
import { formatDistanceToNow } from 'date-fns';

interface RoomCardProps {
  data: DeviceWithReading;
  onClick?: () => void;
}

export function RoomCard({ data, onClick }: RoomCardProps) {
  const { device, reading } = data;
  
  const isOnline = device.is_active && device.last_seen && 
    new Date(device.last_seen).getTime() > Date.now() - 120000; // Active in last 2 minutes
  
  const lastSeen = device.last_seen 
    ? formatDistanceToNow(new Date(device.last_seen), { addSuffix: true })
    : 'Never';
  
  const humanDetected = reading?.human_detected;
  const hasHumanDetection = humanDetected !== null && humanDetected !== undefined;
  
  return (
    <div
      onClick={onClick}
      className={cn(
        'group relative overflow-hidden rounded-xl border bg-card p-5 transition-all cursor-pointer hover:shadow-card-hover',
        isOnline ? 'border-primary/30 hover:border-primary/50' : 'border-border/50 hover:border-border'
      )}
    >
      {/* Status indicator */}
      <div className={cn(
        'absolute right-4 top-4 h-3 w-3 rounded-full',
        isOnline ? 'bg-success animate-pulse' : 'bg-offline'
      )} />
      
      {/* Human Presence Indicator */}
      {hasHumanDetection && (
        <div className={cn(
          'absolute right-12 top-3 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium border',
          humanDetected === 1 
            ? 'bg-success/10 border-success/30 text-success' 
            : 'bg-muted/50 border-border text-muted-foreground'
        )}>
          {humanDetected === 1 ? (
            <>
              <User className="h-3 w-3" />
              <span>Present</span>
            </>
          ) : (
            <>
              <UserX className="h-3 w-3" />
              <span>Absent</span>
            </>
          )}
        </div>
      )}
      
      {/* Room info */}
      <div className="mb-4">
        <h3 className="font-display text-lg font-semibold text-foreground">
          {device.room_name}
        </h3>
        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3" />
          <span>{device.building} • {device.floor}</span>
        </div>
      </div>
      
      {/* Readings Grid */}
      {reading ? (
        <div className="grid grid-cols-2 gap-3">
          {/* Voltage */}
          <div className="rounded-lg bg-muted/50 p-3">
            <div className="flex items-center gap-2 text-accent">
              <Zap className="h-4 w-4" />
              <span className="font-mono text-xs">VOLTAGE</span>
            </div>
            <p className="mt-1 font-display text-xl font-bold text-foreground">
              {reading.voltage.toFixed(1)}
              <span className="ml-1 font-mono text-xs text-muted-foreground">V</span>
            </p>
          </div>
          
          {/* Current */}
          <div className="rounded-lg bg-muted/50 p-3">
            <div className="flex items-center gap-2 text-warning">
              <Thermometer className="h-4 w-4" />
              <span className="font-mono text-xs">CURRENT</span>
            </div>
            <p className="mt-1 font-display text-xl font-bold text-foreground">
              {reading.current.toFixed(2)}
              <span className="ml-1 font-mono text-xs text-muted-foreground">A</span>
            </p>
          </div>
          
          {/* Power Factor */}
          <div className="rounded-lg bg-muted/50 p-3">
            <div className="flex items-center gap-2 text-[hsl(270_70%_55%)]">
              <Activity className="h-4 w-4" />
              <span className="font-mono text-xs">PF</span>
            </div>
            <p className="mt-1 font-display text-xl font-bold text-foreground">
              {reading.power_factor.toFixed(2)}
            </p>
          </div>
          
          {/* Power */}
          <div className="rounded-lg bg-primary/10 p-3 border border-primary/20">
            <div className="flex items-center gap-2 text-primary">
              <Zap className="h-4 w-4" />
              <span className="font-mono text-xs">POWER</span>
            </div>
            <p className="mt-1 font-display text-xl font-bold text-primary">
              {reading.power.toFixed(0)}
              <span className="ml-1 font-mono text-xs">W</span>
            </p>
          </div>
        </div>
      ) : (
        <div className="flex h-32 items-center justify-center rounded-lg bg-muted/30 border border-border/50">
          <p className="font-mono text-sm text-muted-foreground">No data available</p>
        </div>
      )}
      
      {/* Last updated */}
      <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
        <Clock className="h-3 w-3" />
        <span>Updated {lastSeen}</span>
      </div>
      
      {/* Hover overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-primary/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100 pointer-events-none" />
    </div>
  );
}
