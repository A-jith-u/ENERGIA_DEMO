import { AlertCircle, Terminal, Wifi } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export function ConnectionGuide() {
  return (
    <Alert className="border-warning/30 bg-warning/5">
      <AlertCircle className="h-5 w-5 text-warning" />
      <AlertTitle className="font-display text-warning">
        FastAPI Server Not Connected
      </AlertTitle>
      <AlertDescription className="mt-2 space-y-3 text-muted-foreground">
        <p>
          To see live data, start the FastAPI backend on your local machine:
        </p>
        
        <div className="rounded-lg bg-muted/50 border border-border/50 p-3 font-mono text-sm">
          <div className="flex items-center gap-2 text-accent">
            <Terminal className="h-4 w-4" />
            <span>Terminal Commands:</span>
          </div>
          <pre className="mt-2 text-xs text-foreground overflow-x-auto">
{`cd backend
python -m venv venv
source venv/bin/activate  # or venv\\Scripts\\activate on Windows
pip install -r requirements.txt
python app.py`}
          </pre>
        </div>
        
        <div className="flex items-center gap-2 text-sm">
          <Wifi className="h-4 w-4 text-primary" />
          <span>Server runs at: <code className="text-primary font-mono">http://localhost:5000</code></span>
        </div>
        <div className="text-xs">
          <span className="text-muted-foreground">API Docs available at: </span>
          <code className="text-accent font-mono">http://localhost:5000/docs</code>
        </div>
      </AlertDescription>
    </Alert>
  );
}
