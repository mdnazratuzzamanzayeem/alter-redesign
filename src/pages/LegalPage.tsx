import React from 'react';

interface LegalPageProps {
  doc: 'privacy' | 'terms';
}

/**
 * Unified Alter legal pages with transparent Web3Forms disclosures.
 */
export const LegalPage: React.FC<LegalPageProps> = ({ doc }) => {
  const isPrivacy = doc === 'privacy';

  return (
    <div className="paper-grain">
      <article className="max-w-[760px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 lg:pt-16 pb-12">
        <div className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--accent-verdigris)]">
          Legal · Effective 2026
        </div>
        <h1 className="mt-2 font-display font-bold text-[clamp(2rem,4vw,3rem)] leading-[1.04] tracking-[-0.03em] text-[var(--ink-primary)]">
          {isPrivacy ? 'Privacy Policy' : 'Terms of Use'}
        </h1>

        <div className="mt-8 b3-prose" data-scale="base">
          {isPrivacy ? (
            <>
              <p>
                Alter is designed to be a calm, low-tracking publication. We do not run invasive advertising networks, cross-site profiling pixels, or reader account gates.
              </p>

              <h2>1. Reader Preferences Stored Locally</h2>
              <p>
                Your theme choice (Gallery Bone or Darkroom Ink), article reading tone (Bone, Sepia, or Darkroom), and font-size preference are saved locally in your browser via <code>localStorage</code>. These preferences remain on your device and are not sent to external analytics services.
              </p>

              <h2>2. Contact Form Submissions (Web3Forms)</h2>
              <p>
                When you submit the Contact form, your name, email address, and message are transmitted over HTTPS to <strong>Web3Forms</strong>, a third-party form-delivery processor, solely so the message reaches the Alter editorial inbox. Do not submit sensitive personal identification numbers through the public contact form.
              </p>

              <h2>3. External Links & Sources</h2>
              <p>
                Alter essays link to external newsrooms, government portals, and research bodies. Those websites maintain their own privacy policies and terms.
              </p>
            </>
          ) : (
            <>
              <p>
                By reading or using <strong>Alter</strong>, you agree to the following straightforward terms governing our published essays, visual artwork, and research tools.
              </p>

              <h2>1. Editorial Content & Attribution</h2>
              <p>
                All original essays, editorial summaries, and B3 visual compositions published on Alter may be quoted briefly for commentary, reporting, or academic discussion with clear attribution and a link back to the original dispatch URL. Full republication requires prior permission via the Contact desk.
              </p>

              <h2>2. Accuracy, Sources & Evolving Facts</h2>
              <p>
                Alter compiles reporting from publicly documented sources and lists cutoff dates where facts are evolving. Statistics are presented accurately to the best of our editorial review; however, policy announcements, official board revisions, and court outcomes may change after publication.
              </p>

              <h2>3. Acceptable Use</h2>
              <p>
                You agree not to abuse the site, interfere with service availability, or submit unlawful, harassing, or malicious content through the Contact form.
              </p>
            </>
          )}
        </div>
      </article>
    </div>
  );
};
