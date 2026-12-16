import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react';

interface ContactFormProps {
  onNavigate?: (path: string) => void;
}

/**
 * B3 sharp 0px editorial contact form preserving Web3Forms submission,
 * accessible left-aligned labels, sr-only honeypot, and transparent privacy disclosure.
 */
export const ContactForm: React.FC<ContactFormProps> = ({ onNavigate }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
    botcheck: '',
  });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const scheduleReset = (delayMs: number) => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setStatus('idle');
      setFeedbackMsg('');
    }, delayMs);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.botcheck) return;

    if (timerRef.current) window.clearTimeout(timerRef.current);
    setStatus('submitting');
    setFeedbackMsg('');

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: '20c41191-09b3-4c3e-b1c5-ef157eb38720',
          subject: 'New message from Alter Contact Form',
          name: formData.name,
          email: formData.email,
          message: formData.message,
        }),
      });

      const result = await response.json();
      if (response.status === 200 || result.success) {
        setStatus('success');
        setFeedbackMsg('Thank you. Your message has been received by the editorial desk.');
        setFormData({ name: '', email: '', message: '', botcheck: '' });
        scheduleReset(6000);
      } else {
        setStatus('error');
        setFeedbackMsg(result.message || 'Failed to submit. Please try again.');
        scheduleReset(5000);
      }
    } catch {
      setStatus('error');
      setFeedbackMsg('Network error. Please check your connection and try again.');
      scheduleReset(5000);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 w-full text-left" noValidate={false}>
      <label className="sr-only" aria-hidden="true">
        Leave this field empty
        <input
          type="checkbox"
          name="botcheck"
          tabIndex={-1}
          autoComplete="off"
          checked={Boolean(formData.botcheck)}
          onChange={(e) => setFormData((p) => ({ ...p, botcheck: e.target.checked ? 'bot' : '' }))}
        />
      </label>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="contact-name"
          className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-primary)]"
        >
          Full Name
        </label>
        <input
          id="contact-name"
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
          autoComplete="name"
          placeholder="Nadia Rahman"
          className="w-full min-h-[48px] px-4 border bg-[var(--bg-surface)] text-[15px] text-[var(--ink-primary)] placeholder:text-[var(--ink-placeholder)] focus:outline-none focus:border-[var(--focus-ring)] transition-colors"
          style={{ borderColor: 'var(--border-input)' }}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="contact-email"
          className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-primary)]"
        >
          Email Address
        </label>
        <input
          id="contact-email"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
          autoComplete="email"
          placeholder="nadia@example.com"
          className="w-full min-h-[48px] px-4 border bg-[var(--bg-surface)] text-[15px] text-[var(--ink-primary)] placeholder:text-[var(--ink-placeholder)] focus:outline-none focus:border-[var(--focus-ring)] transition-colors"
          style={{ borderColor: 'var(--border-input)' }}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="contact-message"
          className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-primary)]"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          value={formData.message}
          onChange={handleChange}
          required
          placeholder="Share a tip, correction, pitch, or note for the editorial desk…"
          className="w-full p-4 border bg-[var(--bg-surface)] text-[15px] leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-placeholder)] focus:outline-none focus:border-[var(--focus-ring)] transition-colors resize-y"
          style={{ borderColor: 'var(--border-input)' }}
        />
      </div>

      {feedbackMsg && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2.5 px-4 py-3 border text-[14px] leading-snug"
          style={{
            backgroundColor:
              status === 'success' ? 'var(--status-success-bg)' : 'var(--status-error-bg)',
            borderColor: status === 'success' ? 'var(--status-success)' : 'var(--status-error)',
            color: status === 'success' ? 'var(--status-success)' : 'var(--status-error)',
          }}
        >
          {status === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span>{feedbackMsg}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
        <button
          type="submit"
          disabled={status === 'submitting'}
          className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 font-mono-meta text-[12px] uppercase tracking-[0.08em] cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed transition-colors"
          style={{
            backgroundColor: status === 'success' ? 'var(--status-success)' : 'var(--ink-primary)',
            color: 'var(--bg-surface)',
          }}
        >
          {status === 'submitting' ? (
            <>
              <span>Sending</span>
              <Loader2 className="w-4 h-4 animate-spin" />
            </>
          ) : status === 'success' ? (
            <>
              <span>Message Sent</span>
              <CheckCircle2 className="w-4 h-4" />
            </>
          ) : (
            <>
              <span>Send Message</span>
              <Send className="w-3.5 h-3.5" />
            </>
          )}
        </button>

        <p className="text-[12px] leading-snug text-[var(--ink-muted)] max-w-[300px]">
          Delivered securely via Web3Forms. See our{' '}
          <a
            href="/privacy"
            onClick={(e) => {
              if (!onNavigate) return;
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onNavigate('/privacy');
            }}
            className="text-[var(--accent-verdigris)] underline underline-offset-2 hover:text-[var(--accent-rust)]"
          >
            Privacy Policy
          </a>{' '}
          for handling details.
        </p>
      </div>
    </form>
  );
};
