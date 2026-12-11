import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Package,
  RefreshCw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { CATEGORIES } from '../data/seed';
import { useCampusStore } from '../store/useCampusStore';
import { Logo } from '../components/layout/Logo';
import { MobileShell } from '../components/layout/MobileShell';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EditorialImage } from '../components/ui/EditorialImage';

const STEPS = [
  {
    num: '01',
    title: 'Request',
    copy: 'List items you no longer need — clothes, books, kettles, or electronics.',
    icon: Package,
  },
  {
    num: '02',
    title: 'Schedule',
    copy: 'Pick a hostel lobby or SIC gate and a two-hour pickup window.',
    icon: CalendarClock,
  },
  {
    num: '03',
    title: 'We collect',
    copy: 'A campus team volunteer picks up your bundle right on time.',
    icon: Truck,
  },
  {
    num: '04',
    title: 'Second life',
    copy: 'Usable items circulate to incoming students; repairables get routed responsibly.',
    icon: RefreshCw,
  },
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const student = useCampusStore((s) => s.student);

  const handlePrimaryCta = () => {
    if (student) {
      navigate('/request/item');
    } else {
      navigate('/register');
    }
  };

  const scrollToHowItWorks = () => {
    const el = document.getElementById('how-it-works');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <MobileShell showBottomNav={false}>
      {/* Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-bg/90 backdrop-blur-md px-5 py-3.5 border-b border-border/60">
        <Logo />
        {student ? (
          <Link
            to="/home"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-sage-100 px-3.5 py-1.5 text-[13px] font-medium text-forest hover:bg-sage-200/70 transition-colors"
          >
            Open App
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Link>
        ) : (
          <Link
            to="/register"
            className="inline-flex min-h-[40px] items-center rounded-full border border-border bg-surface px-3.5 py-1.5 text-[13px] font-medium text-ink hover:bg-sage-50 transition-colors"
          >
            Student Sign Up
          </Link>
        )}
      </header>

      {/* Hero */}
      <section className="px-5 pt-5 pb-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          <div className="overflow-hidden rounded-[24px] border border-border/80 shadow-card">
            <EditorialImage
              src="/images/hero-reuse.jpg"
              alt="Students passing neatly folded clothes and hardcover books outdoors on campus"
              aspectClass="aspect-[4/3]"
            />
          </div>

          <div className="mt-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-100 px-3 py-1 text-[12px] font-medium text-forest">
              <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              SCIT · SIIB · SCMHRD
            </span>

            <h1 className="mt-3 font-display text-[33px] font-medium leading-[1.12] text-ink">
              Your unused items deserve another chance.
            </h1>

            <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">
              CampusCycle is Symbiosis Infotech Campus&apos;s request-based pickup
              service. Schedule a doorstep or gate collection in under a minute.
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <Button
                variant="accent"
                size="lg"
                fullWidth
                onClick={handlePrimaryCta}
              >
                Request a Pickup
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </Button>
              <Button
                variant="secondary"
                size="md"
                fullWidth
                onClick={scrollToHowItWorks}
              >
                How It Works
              </Button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="px-5 py-8 border-t border-border/70 bg-surface/60">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-forest">
          How It Works
        </p>
        <h2 className="mt-1.5 font-display text-[25px] font-medium text-ink leading-tight">
          From hostel shelf to someone who needs it.
        </h2>

        <div className="mt-5 space-y-3">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.25, delay: idx * 0.05 }}
              >
                <Card tone="white" padding="md" className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sage-100 text-forest">
                    <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold tracking-wider text-ink-subtle">
                        {step.num}
                      </span>
                      <h3 className="font-display text-[17px] font-medium text-ink">
                        {step.title}
                      </h3>
                    </div>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-ink-muted">
                      {step.copy}
                    </p>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Accepted Categories */}
      <section className="px-5 py-8 border-t border-border/70">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-forest">
          What we collect
        </p>
        <h2 className="mt-1.5 font-display text-[25px] font-medium text-ink leading-tight">
          Five everyday categories.
        </h2>
        <p className="mt-1.5 text-[14px] text-ink-muted">
          Clean, intact, or repairable items from your hostel room or study desk.
        </p>

        <div className="mt-5 space-y-3.5">
          {CATEGORIES.map((cat) => (
            <Card
              key={cat.id}
              tone="white"
              padding="none"
              className="overflow-hidden flex items-stretch"
            >
              <div className="w-[116px] shrink-0">
                <EditorialImage
                  src={cat.image}
                  alt={cat.alt}
                  aspectClass="h-full min-h-[96px]"
                />
              </div>
              <div className="flex flex-1 flex-col justify-center p-3.5">
                <h3 className="font-display text-[16px] font-medium text-ink">
                  {cat.label}
                </h3>
                <p className="mt-1 text-[13px] leading-snug text-ink-muted">
                  {cat.description}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Short About */}
      <section className="px-5 py-8 border-t border-border/70 bg-sage-50/70">
        <Card tone="sage" padding="lg">
          <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-forest text-white">
            <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <h2 className="mt-3 font-display text-[21px] font-medium text-ink leading-snug">
            Built for Symbiosis Infotech Campus.
          </h2>
          <p className="mt-2 text-[14px] leading-relaxed text-ink-muted">
            Every semester, batches graduate and move out of Cherry Blossom,
            Gerbera, Frangipani, and Dahlia hostels leaving behind good textbooks,
            kettles, and clothes. CampusCycle keeps those essentials circulating
            within our Hinjewadi campus community instead of going to waste.
          </p>
          <div className="mt-4">
            <Button variant="primary" size="md" onClick={handlePrimaryCta}>
              {student ? 'Start a Pickup Request' : 'Register with Campus PRN'}
            </Button>
          </div>
        </Card>
      </section>

      {/* Footer */}
      <footer className="px-5 py-7 border-t border-border/80 bg-bg">
        <div className="flex items-center justify-between">
          <Logo compact />
          <Link
            to="/admin"
            className="text-[13px] font-medium text-forest underline underline-offset-4 hover:text-forest-hover"
          >
            Team Portal
          </Link>
        </div>
        <p className="mt-3 text-[13px] text-ink-muted">
          Don&apos;t discard. Let it circulate.
        </p>
        <p className="mt-1 text-[12px] text-ink-subtle">
          Symbiosis Infotech Campus · Hinjewadi Phase 1, Pune
        </p>
      </footer>
    </MobileShell>
  );
};
