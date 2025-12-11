import { Zap, Wifi, WifiOff } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useServerHealth } from '@/hooks/useEnergia';

export function Header() {
  const { isConnected, checking } = useServerHealth();
  
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="container flex h-16 items-center justify-between px-4">
        {/* Logo & Title */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-primary/20">
            <Zap className="h-6 w-6 text-primary" />
            <div className="absolute inset-0 rounded-lg bg-primary/20 animate-pulse-glow" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold tracking-wider text-foreground">
              ENERGIA
            </h1>
            <p className="font-body text-xs text-muted-foreground">
              GEC Idukki Energy Management
            </p>
          </div>
        </div>
        
        {/* Right side */}
        <div className="flex items-center gap-4">
          {/* Server Status */}
          <div className="flex items-center gap-2 rounded-full bg-muted/50 px-3 py-1.5">
            {checking ? (
              <div className="h-2 w-2 rounded-full bg-muted-foreground animate-pulse" />
            ) : isConnected ? (
              <>
                <Wifi className="h-4 w-4 text-primary" />
                <span className="font-mono text-xs text-primary">CONNECTED</span>
              </>
            ) : (
              <>
                <WifiOff className="h-4 w-4 text-destructive" />
                <span className="font-mono text-xs text-destructive">OFFLINE</span>
              </>
            )}
          </div>
          
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
