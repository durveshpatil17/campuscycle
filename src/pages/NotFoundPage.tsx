import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { useCampusStore } from '../store/useCampusStore';
import { MobileShell } from '../components/layout/MobileShell';
import { Logo } from '../components/layout/Logo';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();
  const student = useCampusStore((s) => s.student);

  return (
    <MobileShell showBottomNav={false}>
      <header className="flex items-center justify-between px-5 py-3.5 border-b border-border/60 bg-bg">
        <Logo />
      </header>

      <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
        <Card tone="sage" padding="lg" className="w-full space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-surface border border-sage-200 text-forest">
            <Compass className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-forest">
            404 · Page not found
          </p>
          <h1 className="font-display text-[26px] font-medium text-ink leading-tight">
            This path isn&apos;t on campus.
          </h1>
          <p className="text-[14px] leading-relaxed text-ink-muted">
            The page you requested doesn&apos;t exist or may have moved.
          </p>
          <div className="pt-2">
            <Button
              variant="accent"
              size="lg"
              fullWidth
              onClick={() => navigate(student ? '/home' : '/')}
            >
              Back to home
            </Button>
          </div>
        </Card>
      </div>
    </MobileShell>
  );
};
