import React, { useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, PackagePlus, ClipboardList, User } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useCampusStore } from '../../store/useCampusStore';
import { isActiveStatus } from '../../lib/utils';
import { Toast } from '../ui/Toast';

interface MobileShellProps {
  children: React.ReactNode;
  showBottomNav?: boolean;
}

const NAV_ITEMS = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/request/item', label: 'Request', icon: PackagePlus },
  { to: '/requests', label: 'My Requests', icon: ClipboardList },
  { to: '/profile', label: 'Profile', icon: User },
];

export const MobileShell: React.FC<MobileShellProps> = ({
  children,
  showBottomNav = true,
}) => {
  const location = useLocation();
  const student = useCampusStore((s) => s.student);
  const requests = useCampusStore((s) => s.requests);
  const pendingNotification = useCampusStore((s) => s.pendingStatusNotification);
  const consumeStatusNotification = useCampusStore((s) => s.consumeStatusNotification);

  // Trigger toast when returning from admin or when admin updates a status
  useEffect(() => {
    if (student && pendingNotification && !pendingNotification.seen && !location.pathname.startsWith('/admin')) {
      consumeStatusNotification();
    }
  }, [student, pendingNotification, location.pathname, consumeStatusNotification]);

  // Keep localStorage synced across tabs so admin changes reflect immediately in student tab
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'campuscycle-storage-v2') {
        useCampusStore.persist.rehydrate();
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const activeCount = student
    ? requests.filter(
        (r) => r.studentPrn === student.prn && isActiveStatus(r.status)
      ).length
    : 0;

  return (
    <div className="min-h-[100dvh] w-full bg-backdrop flex justify-center">
      <div className="relative flex min-h-[100dvh] w-full max-w-[430px] flex-col bg-bg md:my-4 md:min-h-[calc(100dvh-2rem)] md:rounded-[32px] md:border md:border-border/90 md:shadow-float overflow-x-hidden">
        <Toast />

        <main
          className={cn(
            'flex-1 flex flex-col',
            showBottomNav && 'pb-[calc(5.25rem+env(safe-area-inset-bottom))]'
          )}
        >
          {children}
        </main>

        {showBottomNav && (
          <nav
            aria-label="Primary navigation"
            className="fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 border-t border-border/90 bg-surface/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] md:rounded-b-[32px]"
          >
            <div className="grid grid-cols-4 px-2 py-1.5">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
                const isRequestPath =
                  to === '/request/item' && location.pathname.startsWith('/request');
                return (
                  <NavLink
                    key={to}
                    to={to}
                    className={({ isActive }) => {
                      const active = isActive || isRequestPath;
                      return cn(
                        'relative flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1 text-[11px] font-medium transition-colors',
                        active
                          ? 'text-forest'
                          : 'text-ink-muted hover:text-ink'
                      );
                    }}
                  >
                    {({ isActive }) => {
                      const active = isActive || isRequestPath;
                      return (
                        <>
                          <span
                            className={cn(
                              'relative inline-flex h-7 w-11 items-center justify-center rounded-full transition-colors',
                              active ? 'bg-sage-100' : 'bg-transparent'
                            )}
                          >
                            <Icon className="h-[19px] w-[19px]" strokeWidth={1.75} />
                            {to === '/requests' && activeCount > 0 && (
                              <span
                                aria-label={`${activeCount} active requests`}
                                className="absolute -top-0.5 right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-forest px-1 text-[10px] font-semibold text-white"
                              >
                                {activeCount}
                              </span>
                            )}
                          </span>
                          <span>{label}</span>
                        </>
                      );
                    }}
                  </NavLink>
                );
              })}
            </div>
          </nav>
        )}
      </div>
    </div>
  );
};
