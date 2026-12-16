import React from 'react';
import { ContactForm } from '../components/ContactForm';

interface ContactPageProps {
  onNavigate: (path: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onNavigate }) => {
  return (
    <div className="paper-grain">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 lg:pt-16 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <div className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--accent-verdigris)]">
              Correspondence
            </div>
            <h1 className="mt-2 font-display font-bold text-[clamp(2.2rem,4.5vw,3.4rem)] leading-[1.02] tracking-[-0.03em] text-[var(--ink-primary)]">
              Write to the desk.
            </h1>
            <p className="mt-4 text-[16px] leading-[1.65] text-[var(--ink-muted)]">
              Send corrections, source documents, essay pitches, or feedback on published dispatches. Messages go directly to the Alter editorial inbox.
            </p>

            <div
              className="mt-8 pt-6 border-t space-y-4 text-[14px] text-[var(--ink-muted)]"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div>
                <div className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-primary)]">
                  Corrections & Evidence
                </div>
                <p className="mt-1 leading-relaxed">
                  If you spot an updated dataset, misstated figure, or primary source we missed, include the link and date so our desk can verify and update the dispatch record.
                </p>
              </div>
              <div>
                <div className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-primary)]">
                  Submission Delivery
                </div>
                <p className="mt-1 leading-relaxed">
                  Contact form messages are transmitted via Web3Forms to protect against spam while keeping the reader experience lightweight.
                </p>
              </div>
            </div>
          </div>

          <div
            className="lg:col-span-7 border p-6 sm:p-8 lg:p-10"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <ContactForm onNavigate={onNavigate} />
          </div>
        </div>
      </div>
    </div>
  );
};
