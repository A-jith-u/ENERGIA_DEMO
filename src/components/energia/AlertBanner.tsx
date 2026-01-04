import { AlertTriangle, X } from 'lucide-react';
import { Alert } from '@/lib/api';

interface AlertBannerProps {
  alerts: Alert[];
  onDismiss?: () => void;
}

export function AlertBanner({ alerts, onDismiss }: AlertBannerProps) {
  if (alerts.length === 0) return null;

  return (
    <div className="space-y-3 mb-6">
      {alerts.map((alert, index) => (
        <div
          key={`${alert.device_id}-${index}`}
          className="animate-fade-in rounded-xl border border-warning/50 bg-warning/10 p-4"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 flex-1">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-warning/20">
                <AlertTriangle className="h-5 w-5 text-warning animate-pulse" />
              </div>
              <div className="flex-1">
                <h4 className="font-display text-sm font-semibold text-foreground">
                  Unattended Power Consumption Alert
                </h4>
                <p className="mt-1 text-sm text-muted-foreground">
                  {alert.room_name} • {alert.building} • {alert.floor}
                </p>
                <div className="mt-2 flex flex-wrap gap-4 text-xs font-mono">
                  <span className="text-warning">
                    Power: <strong>{alert.power.toFixed(1)}W</strong>
                  </span>
                  <span className="text-muted-foreground">
                    Voltage: {alert.voltage.toFixed(1)}V
                  </span>
                  <span className="text-muted-foreground">
                    Current: {alert.current.toFixed(2)}A
                  </span>
                </div>
                <p className="mt-2 text-xs text-warning/80">
                  ⚠ No human presence detected but power is being consumed
                </p>
              </div>
            </div>
            {onDismiss && (
              <button
                onClick={onDismiss}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/50 bg-background/50 hover:bg-muted/50 transition-colors"
              >
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
