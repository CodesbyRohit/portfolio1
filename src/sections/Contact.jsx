import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import SectionHeading from '../components/ui/SectionHeading';
import { socials, futureChannels, profile } from '../data/profile';
import { siteConfig } from '../config/site';

const SOCIAL_ICONS = {
  github: (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.7 5.39-5.26 5.68.41.35.77 1.05.77 2.12 0 1.53-.01 2.76-.01 3.14 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45Z" />
    </svg>
  ),
  instagram: (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.72 3.72 0 0 1-1.38-.9c-.42-.42-.68-.82-.9-1.38-.16-.42-.36-1.06-.41-2.23-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41 1.27-.06 1.65-.07 4.85-.07ZM12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63a5.88 5.88 0 0 0-2.13 1.38A5.88 5.88 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.31.8.72 1.47 1.38 2.13a5.88 5.88 0 0 0 2.13 1.38c.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.88 5.88 0 0 0 2.13-1.38 5.88 5.88 0 0 0 1.38-2.13c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.88 5.88 0 0 0-1.38-2.13A5.88 5.88 0 0 0 19.86.63c-.76-.3-1.64-.5-2.91-.56C15.67.01 15.26 0 12 0Zm0 5.84A6.16 6.16 0 1 0 18.16 12 6.16 6.16 0 0 0 12 5.84Zm0 10.15A4 4 0 1 1 16 12a4 4 0 0 1-4 3.99Zm7.85-10.4a1.44 1.44 0 1 1-2.88 0 1.44 1.44 0 0 1 2.88 0Z" />
    </svg>
  ),
  email: (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 4.24-8 5-8-5V6l8 5 8-5v2.24Z" />
    </svg>
  ),
};

const CTAS = [
  { title: 'Need an AI Engineer?', sub: 'LLM apps, RAG pipelines, agentic systems.' },
  { title: 'Need a Full Stack Developer?', sub: 'React + Node, shipped end-to-end.' },
  { title: 'Looking for a Hackathon Teammate?', sub: 'I build fast and iterate faster.' },
  { title: 'Want to collaborate?', sub: 'Open source, research, or product.' },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateField(name, value) {
  if (name === 'name') {
    if (!value.trim()) return 'Callsign required.';
    if (value.trim().length < 2) return 'Callsign must be at least 2 characters.';
  }
  if (name === 'email') {
    if (!value.trim()) return 'Return frequency required.';
    if (!EMAIL_RE.test(value.trim())) return 'Enter a valid email address.';
  }
  if (name === 'message') {
    if (!value.trim()) return 'Message payload required.';
    if (value.trim().length < 10) return 'Message must be at least 10 characters.';
  }
  return '';
}

/**
 * POST the message through the configured provider.
 * @returns {Promise<{ok: boolean, error?: string}>}
 */
async function transmitMessage(form) {
  const { provider, formspreeFormId, emailjs } = siteConfig.contact;

  if (provider === 'formspree' && formspreeFormId) {
    const res = await fetch(`https://formspree.io/f/${formspreeFormId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ name: form.name, email: form.email, message: form.message }),
    });
    if (!res.ok) {
      return {
        ok: false,
        error: `Transmission failed (status ${res.status}). Try again or email me directly.`,
      };
    }
    return { ok: true };
  }

  if (provider === 'emailjs' && emailjs.serviceId && emailjs.templateId) {
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: emailjs.serviceId,
        template_id: emailjs.templateId,
        user_id: emailjs.publicKey,
        template_params: {
          from_name: form.name,
          reply_to: form.email,
          message: form.message,
        },
      }),
    });
    if (!res.ok) {
      return { ok: false, error: 'Transmission failed. Try again or email me directly.' };
    }
    return { ok: true };
  }

  // No (working) backend configured → open the visitor's mail client.
  // Warn so a misconfigured provider (e.g. 'resend' or missing keys) is audible in dev.
  if (provider !== 'none') {
    console.warn(
      '[Command Center] Contact provider "' +
        provider +
        '" is not configured; falling back to mailto.',
    );
  }
  const subject = encodeURIComponent(`[Command Center] Message from ${form.name || 'Visitor'}`);
  const body = encodeURIComponent(`${form.message}\n\n— ${form.name} (${form.email})`);
  window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  return { ok: true };
}

export default function Contact() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    message: '',
    [siteConfig.contact.honeypotField]: '',
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [errorMsg, setErrorMsg] = useState('');
  const backendConfigured =
    (siteConfig.contact.provider === 'formspree' && Boolean(siteConfig.contact.formspreeFormId)) ||
    (siteConfig.contact.provider === 'emailjs' &&
      Boolean(siteConfig.contact.emailjs.serviceId && siteConfig.contact.emailjs.templateId));
  const mountedAt = useRef(Date.now());

  // Clear transient success/error status automatically
  useEffect(() => {
    if (status === 'sent' || status === 'error') {
      const t = setTimeout(() => setStatus('idle'), 5000);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [status]);

  const setField = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    // Live-validate on blur-worthy edits: clear error as user fixes the field
    if (errors[name]) {
      const next = { ...errors };
      if (!validateField(name, value)) delete next[name];
      setErrors(next);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // ── Spam protection ──────────────────────────────────────
    // Honeypot: if the hidden "company" field has content it's a bot.
    if (form[siteConfig.contact.honeypotField]) {
      setStatus('sent'); // pretend success, drop silently
      return;
    }
    // Rate limit: human visitors don't submit within a few seconds of load.
    if (Date.now() - mountedAt.current < siteConfig.contact.minSubmitMs) {
      setStatus('sent'); // pretend success, drop silently
      return;
    }

    // ── Validation ───────────────────────────────────────────
    const nextErrors = {};
    for (const field of ['name', 'email', 'message']) {
      const msg = validateField(field, form[field]);
      if (msg) nextErrors[field] = msg;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatus('error');
      setErrorMsg('Please correct the highlighted fields before transmitting.');
      return;
    }

    setStatus('sending');
    const result = await transmitMessage(form);
    if (result.ok) {
      setStatus('sent');
      setForm({ name: '', email: '', message: '', [siteConfig.contact.honeypotField]: '' });
      setErrors({});
    } else {
      setStatus('error');
      setErrorMsg(result.error || 'Transmission failed. Try again or email me directly.');
    }
  };

  const statusLabel = {
    idle: 'CHANNEL OPEN',
    sending: 'TRANSMITTING…',
    sent: 'MESSAGE AWAY',
    error: 'TRANSMISSION FAILED',
  }[status];

  return (
    <section id="contact" className="section contact" aria-label="Contact">
      <div className="container">
        <SectionHeading
          tag="SEC-06 // CONTACT COMMAND CENTER"
          title={
            <>
              Open a <em>Channel</em>
            </>
          }
          sub="Let's build something extraordinary. Choose your mission below."
        />

        {/* CTA cards */}
        <div className="contact__ctas">
          {CTAS.map((c, i) => (
            <motion.div
              key={c.title}
              className="contact__cta"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-8%' }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
            >
              <span className="contact__cta-num">0{i + 1}</span>
              <h3>{c.title}</h3>
              <p>{c.sub}</p>
            </motion.div>
          ))}
        </div>

        <div className="contact__layout">
          {/* Social channels */}
          <div className="contact__channels">
            <h3 className="contact__subhead">// COMMUNICATION CHANNELS</h3>
            <div className="contact__socials">
              {socials.map((s) => (
                <a
                  key={s.id}
                  className="contact__social"
                  href={s.url}
                  target={s.id === 'email' ? undefined : '_blank'}
                  rel={s.id === 'email' ? undefined : 'noopener noreferrer'}
                >
                  <span className="contact__social-icon">{SOCIAL_ICONS[s.id]}</span>
                  <span className="contact__social-info">
                    <span className="contact__social-label">{s.label}</span>
                    <span className="contact__social-handle">{s.handle}</span>
                  </span>
                  <span className="contact__social-arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              ))}
            </div>

            {/* Future placeholder channels */}
            <div className="contact__future">
              <span className="contact__future-head">// CHANNELS COMING ONLINE</span>
              <div className="contact__future-list">
                {futureChannels.map((ch) => (
                  <span key={ch} className="contact__future-chip">
                    {ch}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Message form */}
          <form
            className="contact__form"
            onSubmit={handleSubmit}
            aria-label="Contact form"
            noValidate
          >
            <div className="contact__form-head">
              <span className="contact__form-prompt">&gt;_ transmit_message</span>
              <span
                className={`contact__form-status ${status === 'error' ? 'contact__form-status--error' : ''}`}
                role="status"
                aria-live="polite"
              >
                <span className="contact__form-dot" aria-hidden="true" />
                {statusLabel}
              </span>
            </div>

            {/* Honeypot — visually hidden, bots fill it, humans can't */}
            <div className="field field--hp" aria-hidden="true">
              <label
                className="field__label"
                htmlFor={`contact-${siteConfig.contact.honeypotField}`}
              >
                COMPANY
              </label>
              <input
                id={`contact-${siteConfig.contact.honeypotField}`}
                className="field__input"
                type="text"
                name={siteConfig.contact.honeypotField}
                tabIndex={-1}
                autoComplete="off"
                value={form[siteConfig.contact.honeypotField]}
                onChange={(e) => setField(siteConfig.contact.honeypotField, e.target.value)}
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="contact-name">
                CALLSIGN
              </label>
              <input
                id="contact-name"
                className={`field__input ${errors.name ? 'field__input--invalid' : ''}`}
                type="text"
                name="name"
                required
                autoComplete="name"
                placeholder="Your name"
                value={form.name}
                onChange={(e) => setField('name', e.target.value)}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'contact-name-error' : undefined}
              />
              {errors.name && (
                <p className="field__error" id="contact-name-error">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="field">
              <label className="field__label" htmlFor="contact-email">
                RETURN FREQUENCY
              </label>
              <input
                id="contact-email"
                className={`field__input ${errors.email ? 'field__input--invalid' : ''}`}
                type="email"
                name="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setField('email', e.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'contact-email-error' : undefined}
              />
              {errors.email && (
                <p className="field__error" id="contact-email-error">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="field">
              <label className="field__label" htmlFor="contact-message">
                MESSAGE PAYLOAD
              </label>
              <textarea
                id="contact-message"
                className={`field__input field__input--area ${errors.message ? 'field__input--invalid' : ''}`}
                name="message"
                required
                rows={5}
                placeholder="What should we build together?"
                value={form.message}
                onChange={(e) => setField('message', e.target.value)}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={`contact-form-note${errors.message ? ' contact-message-error' : ''}`}
              />
              {errors.message && (
                <p className="field__error" id="contact-message-error">
                  {errors.message}
                </p>
              )}
            </div>

            {status === 'error' && errorMsg && (
              <p className="contact__form-alert" role="alert">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="btn btn--primary contact__submit"
              disabled={status === 'sending'}
            >
              {status === 'sending' ? 'Transmitting…' : 'Transmit Message'}
            </button>
            <p id="contact-form-note" className="contact__form-note">
              {backendConfigured
                ? 'Delivered straight to my inbox — or reach me directly at '
                : 'Opens your mail client — or reach me directly at '}
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
