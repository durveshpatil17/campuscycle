import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Building2,
  Coins,
  Hash,
  Home,
  LogOut,
  Mail,
  RotateCcw,
  Shield,
} from 'lucide-react';
import { useCampusStore } from '../store/useCampusStore';
import { getTotalItemCount } from '../lib/utils';
import { getStudentBalance } from '../lib/pointsSelectors';
import { getLevelInfo } from '../lib/rewards';
import { MobileShell } from '../components/layout/MobileShell';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const student = useCampusStore((s) => s.student);
  const requests = useCampusStore((s) => s.requests);
  const ledger = useCampusStore((s) => s.ledger);
  const resetDemoData = useCampusStore((s) => s.resetDemoData);
  const logoutStudent = useCampusStore((s) => s.logoutStudent);

  if (!student) return null;

  const myRequests = requests.filter((r) => r.studentPrn === student.prn);
  const totalItemsCirculated = myRequests
    .filter((r) => r.status !== 'Cancelled')
    .reduce((sum, r) => sum + getTotalItemCount(r), 0);

  const balance = getStudentBalance(ledger, student.prn);
  const level = getLevelInfo(balance);

  const initials = student.fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const handleLogout = () => {
    logoutStudent();
    navigate('/');
  };

  return (
    <MobileShell>
      <header className="px-5 pt-5 pb-3 border-b border-border/60 bg-bg">
        <h1 className="font-display text-[26px] font-medium text-ink">
          Profile
        </h1>
        <p className="text-[12.5px] text-ink-muted">
          Symbiosis Infotech Campus student account
        </p>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex-1 px-5 py-5 space-y-5"
      >
        {/* Student Identity */}
        <Card tone="white" padding="lg">
          <div className="flex items-center gap-3.5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-forest font-display text-[20px] font-medium text-white">
              {initials || 'SC'}
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-[20px] font-medium text-ink truncate">
                {student.fullName}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <span className="inline-flex rounded-full bg-sage-100 px-2.5 py-0.5 text-[12px] font-medium text-forest">
                  {student.institute}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-forest text-white px-2.5 py-0.5 text-[12px] font-medium">
                  <Award className="h-3 w-3" strokeWidth={1.75} />
                  {level.name}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-2.5 border-t border-border/70 pt-4 text-[13.5px]">
            <div className="flex items-center gap-2.5 text-ink">
              <Mail className="h-4 w-4 text-forest shrink-0" strokeWidth={1.75} />
              <span className="truncate">{student.email}</span>
            </div>
            <div className="flex items-center gap-2.5 text-ink">
              <Hash className="h-4 w-4 text-forest shrink-0" strokeWidth={1.75} />
              <span>PRN {student.prn}</span>
            </div>
            <div className="flex items-center gap-2.5 text-ink">
              <Home className="h-4 w-4 text-forest shrink-0" strokeWidth={1.75} />
              <span>{student.residence}</span>
            </div>
            <div className="flex items-center gap-2.5 text-ink">
              <Building2 className="h-4 w-4 text-forest shrink-0" strokeWidth={1.75} />
              <span>Symbiosis Infotech Campus, Pune</span>
            </div>
          </div>
        </Card>

        {/* Cycle Points Row (opens /rewards Track tab) */}
        <Link to="/rewards" className="block">
          <Card
            tone="sage"
            padding="md"
            className="flex items-center justify-between gap-3 hover:bg-sage-100 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-forest text-white">
                <Coins className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <div>
                <p className="text-[12px] font-medium text-forest">
                  Cycle Points · {level.name}
                </p>
                <p className="font-display text-[21px] font-medium text-ink leading-tight">
                  {balance} points
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-forest" strokeWidth={1.75} />
          </Card>
        </Link>

        {/* Real Activity Summary */}
        <div className="grid grid-cols-2 gap-3">
          <Card tone="white" padding="md">
            <p className="text-[12px] font-medium text-ink-muted">Requests</p>
            <p className="mt-1 font-display text-[26px] font-medium text-ink">
              {myRequests.length}
            </p>
          </Card>
          <Card tone="white" padding="md">
            <p className="text-[12px] font-medium text-ink-muted">Items listed</p>
            <p className="mt-1 font-display text-[26px] font-medium text-ink">
              {totalItemsCirculated}
            </p>
          </Card>
        </div>

        {/* Utility Actions */}
        <div className="space-y-2.5 pt-1">
          <Link
            to="/admin"
            className="flex min-h-[48px] w-full items-center justify-between rounded-[18px] border border-border bg-surface px-4 py-3 text-[14px] font-medium text-ink hover:bg-sage-50 transition-colors"
          >
            <span className="inline-flex items-center gap-2.5">
              <Shield className="h-4 w-4 text-forest" strokeWidth={1.75} />
              Open Campus Team Portal (/admin)
            </span>
            <span className="text-[12px] text-ink-subtle">Staff</span>
          </Link>

          <Button
            variant="secondary"
            fullWidth
            onClick={resetDemoData}
            className="justify-start px-4"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
            Reset demo data
          </Button>

          <Button
            variant="danger"
            fullWidth
            onClick={handleLogout}
            className="justify-start px-4"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.75} />
            Log out
          </Button>
        </div>
      </motion.div>
    </MobileShell>
  );
};
