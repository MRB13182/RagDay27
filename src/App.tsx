import React, { useEffect, useState } from 'react';

type Phase = 'intro' | 'clearing' | 'final';

const FarewellScreen: React.FC<{ phase: Phase }> = ({ phase }) => (
  <main className={`farewell-screen farewell-screen--${phase}`} aria-label="National Ideal College Batch 27 farewell">
    <div className="farewell-inner">
      <p className="farewell-kicker">NATIONAL IDEAL COLLEGE <span>·</span> BATCH 27</p>
      <div className="farewell-rule" aria-hidden="true" />
      <p className="farewell-bangla">একটি অধ্যায়ের শেষ, স্মৃতির নয়।</p>
      <h1 className="farewell-title">THANK YOU, BATCH 27.</h1>
      <p className="farewell-copy">
        The celebrations may be over, but the memories we made will stay with us forever.
      </p>
      <p className="farewell-bangla farewell-bangla--small">
        একসাথে কাটানো প্রতিটি মুহূর্ত, প্রতিটি হাসি—সবই থেকে যাবে হৃদয়ের পাতায়।
      </p>
      <p className="farewell-signoff">WITH LOVE &amp; GRATITUDE <span>— NIC BATCH 27</span></p>
    </div>
    <p className="farewell-footer">A CHAPTER ENDS. THE MEMORIES REMAIN.</p>
  </main>
);

export default function App() {
  const [phase, setPhase] = useState<Phase>('intro');

  useEffect(() => {
    // Internal elapsed-time tracking only. Never rendered in the UI.
    const startedAt = Date.now();
    let elapsedMs = 0;
    const elapsedTimer = window.setInterval(() => {
      elapsedMs = Date.now() - startedAt;
    }, 250);

    const clearTimer = window.setTimeout(() => setPhase('clearing'), 5000);
    const finalTimer = window.setTimeout(() => setPhase('final'), 6500);

    return () => {
      window.clearInterval(elapsedTimer);
      window.clearTimeout(clearTimer);
      window.clearTimeout(finalTimer);
      void elapsedMs;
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

  return <FarewellScreen phase={phase} />;
}
