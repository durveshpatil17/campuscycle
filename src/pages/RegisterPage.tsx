import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Building2, Info } from 'lucide-react';
import {
  INSTITUTES,
  Institute,
  RESIDENCES,
  Residence,
} from '../data/seed';
import { useCampusStore } from '../store/useCampusStore';
import { MobileShell } from '../components/layout/MobileShell';
import { Logo } from '../components/layout/Logo';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { Card } from '../components/ui/Card';
import { Stepper } from '../components/ui/Stepper';
import { AnimatedCheckmark } from '../components/ui/AnimatedCheckmark';

type RegPhase = 'eligibility' | 'not-campus' | 'details' | 'success';

interface FormErrors {
  fullName?: string;
  email?: string;
  prn?: string;
}

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo =
    (location.state as { from?: string } | null)?.from || '/home';
  const student = useCampusStore((s) => s.student);
  const registerStudent = useCampusStore((s) => s.registerStudent);
  const loginDemoStudent = useCampusStore((s) => s.loginDemoStudent);

  const [phase, setPhase] = useState<RegPhase>('eligibility');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [institute, setInstitute] = useState<Institute>('SCIT');
  const [prn, setPrn] = useState('');
  const [residence, setResidence] = useState<Residence>('Cherry Blossom Hostel');
  const [errors, setErrors] = useState<FormErrors>({});

  if (student && phase !== 'success') {
    return (
      <MobileShell showBottomNav={false}>
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <Logo />
          <h1 className="mt-6 font-display text-[24px] font-medium text-ink">
            Signed in as {student.fullName.split(' ')[0]}
          </h1>
          <p className="mt-2 text-[14px] text-ink-muted">
            {student.institute} · {student.residence}
          </p>
          <div className="mt-6 w-full space-y-2.5">
            <Button
              variant="primary"
              fullWidth
              onClick={() => navigate(returnTo, { replace: true })}
            >
              Continue
            </Button>
            <Button variant="ghost" fullWidth onClick={() => navigate('/')}>
              Back to Landing
            </Button>
          </div>
        </div>
      </MobileShell>
    );
  }

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      nextErrors.email = 'Enter a valid campus or personal email address.';
    }
    const cleanPrn = prn.trim();
    if (!/^\d{8,14}$/.test(cleanPrn)) {
      nextErrors.prn = 'PRN must be 8 to 14 digits.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const result = registerStudent({
      fullName: fullName.trim(),
      email: email.trim(),
      institute,
      prn: prn.trim(),
      residence,
    });

    if (!result.ok) {
      setErrors((prev) => ({
        ...prev,
        prn: result.error || 'This PRN is already registered.',
      }));
      return;
    }

    setPhase('success');
  };

  return (
    <MobileShell showBottomNav={false}>
      <header className="flex items-center justify-between px-5 py-3.5 border-b border-border/60 bg-bg">
        <Link
          to="/"
          aria-label="Back to landing"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-sage-100 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={1.75} />
        </Link>
        <Logo compact />
        <div className="w-10" />
      </header>

      <div className="px-5 pt-4">
        {(phase === 'eligibility' || phase === 'details') && (
          <Stepper
            currentStep={phase === 'eligibility' ? 1 : 2}
            totalSteps={2}
            labels={['Campus check', 'Your details']}
          />
        )}
      </div>

      <div className="flex-1 px-5 py-6 flex flex-col">
        <AnimatePresence mode="wait">
          {phase === 'eligibility' && (
            <motion.div
              key="eligibility"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="flex flex-1 flex-col justify-between"
            >
              <div>
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-sage-100 text-forest">
                  <Building2 className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <h1 className="mt-4 font-display text-[28px] font-medium leading-tight text-ink">
                  Are you a student at Symbiosis Infotech Campus?
                </h1>
                <p className="mt-2.5 text-[15px] leading-relaxed text-ink-muted">
                  Pickups currently cover SCIT, SIIB, and SCMHRD students living
                  in campus hostels or commuting via Gates 1–3.
                </p>

                <div className="mt-7 space-y-3">
                  <button
                    type="button"
                    onClick={() => setPhase('details')}
                    className="w-full min-h-[60px] flex items-center justify-between rounded-[20px] border border-forest/30 bg-surface p-4 text-left shadow-card hover:border-forest hover:bg-sage-50/50 transition-colors cursor-pointer"
                  >
                    <div>
                      <p className="text-[15px] font-semibold text-ink">
                        Yes, I&apos;m a student at SIC
                      </p>
                      <p className="mt-0.5 text-[13px] text-ink-muted">
                        SCIT, SIIB, or SCMHRD
                      </p>
                    </div>
                    <ArrowRight className="h-5 w-5 text-forest" strokeWidth={1.75} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setPhase('not-campus')}
                    className="w-full min-h-[60px] flex items-center justify-between rounded-[20px] border border-border bg-surface p-4 text-left hover:bg-sage-50/40 transition-colors cursor-pointer"
                  >
                    <div>
                      <p className="text-[15px] font-medium text-ink">
                        No, I&apos;m not at this campus
                      </p>
                      <p className="mt-0.5 text-[13px] text-ink-muted">
                        Other institute or outside Hinjewadi
                      </p>
                    </div>
                    <ArrowRight className="h-5 w-5 text-ink-subtle" strokeWidth={1.75} />
                  </button>

                  <div className="pt-2">
                    <Button
                      variant="secondary"
                      fullWidth
                      onClick={() => {
                        loginDemoStudent();
                        navigate(returnTo, { replace: true });
                      }}
                    >
                      Use demo student (Ananya · 260 pts)
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {phase === 'not-campus' && (
            <motion.div
              key="not-campus"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="flex flex-1 flex-col justify-center"
            >
              <Card tone="sage" padding="lg">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface text-forest border border-sage-200">
                  <Info className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <h1 className="mt-4 font-display text-[25px] font-medium text-ink leading-tight">
                  Currently for campus students only.
                </h1>
                <p className="mt-2.5 text-[14.5px] leading-relaxed text-ink-muted">
                  CampusCycle pickups are coordinated by student volunteers within
                  Symbiosis Infotech Campus (SCIT, SIIB, SCMHRD) right now. We
                  hope to welcome neighbouring campuses soon.
                </p>
                <div className="mt-6 flex flex-col gap-2.5">
                  <Button variant="primary" fullWidth onClick={() => navigate('/')}>
                    Back to CampusCycle
                  </Button>
                  <Button
                    variant="ghost"
                    fullWidth
                    onClick={() => setPhase('eligibility')}
                  >
                    Check eligibility again
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}

          {phase === 'details' && (
            <motion.form
              key="details"
              onSubmit={handleSubmit}
              noValidate
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="flex flex-1 flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div>
                  <h1 className="font-display text-[26px] font-medium text-ink leading-tight">
                    Set up your campus profile
                  </h1>
                  <p className="mt-1 text-[14px] text-ink-muted">
                    Used only to coordinate your pickups smoothly.
                  </p>
                </div>

                {/* Full Name */}
                <div>
                  <label
                    htmlFor="reg-fullname"
                    className="block text-[13px] font-medium text-ink mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="reg-fullname"
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errors.fullName) setErrors({ ...errors, fullName: undefined });
                    }}
                    placeholder="e.g. Aarohi Deshmukh"
                    className="w-full min-h-[48px] rounded-[16px] border border-border bg-surface px-4 text-[16px] text-ink placeholder:text-ink-subtle"
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-[12.5px] text-danger">{errors.fullName}</p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="reg-email"
                    className="block text-[13px] font-medium text-ink mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors({ ...errors, email: undefined });
                    }}
                    placeholder="e.g. aarohi@scit.edu"
                    className="w-full min-h-[48px] rounded-[16px] border border-border bg-surface px-4 text-[16px] text-ink placeholder:text-ink-subtle"
                  />
                  {errors.email && (
                    <p className="mt-1 text-[12.5px] text-danger">{errors.email}</p>
                  )}
                </div>

                {/* Institute */}
                <div>
                  <span className="block text-[13px] font-medium text-ink mb-2">
                    Institute
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {INSTITUTES.map((inst) => (
                      <Chip
                        key={inst}
                        selected={institute === inst}
                        onClick={() => setInstitute(inst)}
                      >
                        {inst}
                      </Chip>
                    ))}
                  </div>
                </div>

                {/* PRN */}
                <div>
                  <label
                    htmlFor="reg-prn"
                    className="block text-[13px] font-medium text-ink mb-1.5"
                  >
                    PRN (Permanent Registration Number)
                  </label>
                  <input
                    id="reg-prn"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={prn}
                    onChange={(e) => {
                      const digitsOnly = e.target.value.replace(/\D/g, '');
                      setPrn(digitsOnly);
                      if (errors.prn) setErrors({ ...errors, prn: undefined });
                    }}
                    placeholder="e.g. 24030142099"
                    className="w-full min-h-[48px] rounded-[16px] border border-border bg-surface px-4 text-[16px] text-ink placeholder:text-ink-subtle tracking-wide"
                  />
                  {errors.prn ? (
                    <p className="mt-1 text-[12.5px] text-danger">{errors.prn}</p>
                  ) : (
                    <p className="mt-1 text-[12px] text-ink-subtle">
                      Unique per student · 8–14 digits
                    </p>
                  )}
                </div>

                {/* Residence */}
                <div>
                  <span className="block text-[13px] font-medium text-ink mb-2">
                    Hostel Residence
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {RESIDENCES.map((res) => (
                      <Chip
                        key={res}
                        selected={residence === res}
                        onClick={() => setResidence(res)}
                        className="justify-start text-left px-3.5 text-[13px]"
                      >
                        {res.replace(' Hostel', '')}
                      </Chip>
                    ))}
                  </div>
                </div>
              </div>

              <div className="sticky bottom-0 bg-bg/95 backdrop-blur-sm pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-border/60">
                <Button type="submit" variant="accent" size="lg" fullWidth>
                  Complete Registration
                </Button>
              </div>
            </motion.form>
          )}

          {phase === 'success' && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="flex flex-1 flex-col items-center justify-center text-center py-8"
            >
              <AnimatedCheckmark />
              <h1 className="mt-6 font-display text-[28px] font-medium text-ink leading-tight">
                You&apos;re all set, {fullName.trim().split(' ')[0]}.
              </h1>
              <p className="mt-2.5 max-w-[300px] text-[14.5px] leading-relaxed text-ink-muted">
                Your {institute} profile is ready. Let&apos;s put your unused
                items back in circulation.
              </p>
              <div className="mt-8 w-full">
                <Button
                  variant="accent"
                  size="lg"
                  fullWidth
                  onClick={() => navigate(returnTo, { replace: true })}
                >
                  Continue
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MobileShell>
  );
};
