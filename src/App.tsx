import React, { Suspense, useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { MemoryArchiveStrip } from './components/MemoryArchiveStrip';
import { EventInformationSection } from './components/EventInformationSection';
import { Footer } from './components/Footer';
import { JerseyShowcaseSection } from './components/JerseyShowcaseSection';
import { ImportantNoticeModal } from './components/ImportantNoticeModal';
import { ContactInformationSection } from './components/ContactInformationSection';
import { SectionErrorBoundary } from './components/ErrorBoundary';
import { lazyWithRetry, safeReplaceHistory, safeScrollToTop } from './lib/browserUtils';
import { parseSafeDate } from './lib/dateUtils';
import { loadRemoteSuperAdminSettings } from './lib/superAdminTextSettings';

const RegistrationForm = lazyWithRetry(() =>
  import('./components/RegistrationForm').then(m => ({ default: m.RegistrationForm }))
);
const InvitationCardPage = lazyWithRetry(() =>
  import('./components/InvitationCardPage').then(m => ({ default: m.InvitationCardPage }))
);
const GallerySection = lazyWithRetry(() =>
  import('./components/GallerySection').then(m => ({ default: m.GallerySection }))
);
const AdminPortal = lazyWithRetry(() =>
  import('./components/AdminPortal').then(m => ({ default: m.AdminPortal }))
);
import {
  websiteIdentityConfig,
  eventSettingsConfig,
  registrationSettingsConfig,
  countdownSettingsConfig,
  importantNoticeConfig,
  getJerseyShowcaseCards,
} from './config/eventConfig';
import type {
  InvitationRecord,
  InvitationStatus,
  EventCard,
  WebsiteSettings,
  BrandingSettings,
  PdfSettings,
  PaymentSettings,
  JerseyShowcaseSettings,
  GenderType,
} from './types';
import {
  approveRegistration,
  rejectRegistration,
  deleteRegistration,
} from './services/admin';

import { ArrowRight, Bell, CheckCircle2, AlertCircle, Info, X, ShieldAlert, Ticket } from 'lucide-react';

const ViewLoadingFallback: React.FC<{ label?: string }> = ({ label = 'Loading view...' }) => (
  <div className="min-h-[50vh] flex items-center justify-center px-4 py-16" role="status" aria-live="polite">
    <div className="flex items-center gap-3 rounded-xl border border-[#C9D0D9]/20 bg-[#10141B]/95 px-5 py-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.85)] backdrop-blur-xl">
      <span className="h-4 w-4 rounded-full border-2 border-[#8BEAFF] border-t-transparent animate-spin" />
      <span className="text-xs sm:text-sm font-semibold tracking-wide text-[#F5F7FA]">{label}</span>
    </div>
  </div>
);

type FarewellPhase = 'intro' | 'clearing' | 'final';

const FarewellScreen: React.FC<{ phase: FarewellPhase }> = ({ phase }) => (
  <main
    className={`farewell-screen farewell-screen--${phase}`}
    aria-label="National Ideal College Batch 27 farewell"
  >
    <div className="farewell-inner">
      <div className="farewell-kicker">NATIONAL IDEAL COLLEGE · BATCH 27</div>
      <div className="farewell-rule" />
      <p className="farewell-bangla">একটি অধ্যায়ের শেষ, স্মৃতির নয়।</p>
      <h1 className="farewell-title">THANK YOU, BATCH 27.</h1>
      <p className="farewell-copy">
        The celebrations may be over, but the memories will stay with us forever.
      </p>
      <p className="farewell-bangla farewell-bangla--small">
        একসাথে কাটানো মুহূর্তগুলো আমাদের গল্প হয়ে থেকে যাবে।
      </p>
      <div className="farewell-signoff">WITH LOVE & GRATITUDE <span>— NIC BATCH 27</span></div>
    </div>
    <div className="farewell-footer">A MEMORY THAT WILL ALWAYS FEEL LIKE HOME.</div>
  </main>
);

export default function App() {
  const [farewellPhase, setFarewellPhase] = useState<FarewellPhase>('intro');

  useEffect(() => {
    const clearTimer = window.setTimeout(() => setFarewellPhase('clearing'), 5000);
    const finalTimer = window.setTimeout(() => setFarewellPhase('final'), 6500);
    return () => {
      window.clearTimeout(clearTimer);
      window.clearTimeout(finalTimer);
    };
  }, []);

  useEffect(() => {
    document.title = 'Thank You, Batch 27 | National Ideal College';
    document.documentElement.classList.add('farewell-document');
    document.body.classList.add('farewell-document');
    return () => {
      document.documentElement.classList.remove('farewell-document');
      document.body.classList.remove('farewell-document');
    };
  }, []);

  return <FarewellScreen phase={farewellPhase} />;
}
