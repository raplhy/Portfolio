'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Check, Send, Mail, MapPin, MessageCircle } from 'lucide-react';
import { profile } from '@/lib/data';
import { cn } from '@/lib/utils';

export interface Contact2Props {
  heading?: React.ReactNode;
  subheading?: React.ReactNode;
  monogram?: string;
  name?: string;
  role?: string;
  location?: string;
  email?: string;
  socials?: Array<{ label: string; href: string }>;
  className?: string;
  id?: string;
}

export default function Contact2({
  heading = (
    <>
      Ready to build
      <br />
      <span className="text-accent">something scalable?</span>
    </>
  ),
  subheading = 'Contact Me',
  monogram = 'AH',
  name = profile.name,
  role = 'Software Engineering Student • Backend Developer',
  location = profile.location,
  email = profile.email,
  socials = [
    { label: 'LinkedIn', href: profile.linkedin },
    { label: 'GitHub', href: profile.github },
    { label: 'Instagram', href: profile.instagram },
    { label: 'Discord', href: profile.discord },
  ],
  className,
  id = 'contact',
}: Contact2Props) {
  const [agreed, setAgreed] = React.useState(true);
  const [formData, setFormData] = React.useState({
    firstName: '',
    lastName: '',
    email: '',
    company: '',
    message: '',
  });
  const [status, setStatus] = React.useState<{
    type: 'success' | 'error' | 'submitting';
    message: string;
  } | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (status) setStatus(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.firstName.trim() && !formData.lastName.trim()) {
      setStatus({ type: 'error', message: 'Please enter your name.' });
      return;
    }

    if (!formData.message.trim()) {
      setStatus({ type: 'error', message: 'Please type a message before submitting.' });
      return;
    }

    setStatus({ type: 'submitting', message: 'Preparing your email client…' });

    const fullName = `${formData.firstName} ${formData.lastName}`.trim();
    const subject = encodeURIComponent(
      `Portfolio Inquiry${formData.company ? ` from ${formData.company}` : ''} - ${fullName || 'New Message'}`
    );

    const bodyLines = [
      `Hi Muhammad Abhiraffa Hamizan,`,
      '',
      formData.message.trim(),
      '',
      '---',
      `Sender: ${fullName || 'Visitor'}`,
      formData.email ? `Email: ${formData.email}` : '',
      formData.company ? `Organization/Company: ${formData.company}` : '',
    ].filter(Boolean);

    const mailtoUrl = `mailto:${email}?subject=${subject}&body=${encodeURIComponent(
      bodyLines.join('\n')
    )}`;

    setTimeout(() => {
      window.location.href = mailtoUrl;
      setStatus({
        type: 'success',
        message: 'Your email client has been opened with your pre-filled message.',
      });
    }, 400);
  };

  const handleWhatsAppSend = () => {
    const fullName = `${formData.firstName} ${formData.lastName}`.trim();
    const lines = [
      `Halo Muhammad Abhiraffa Hamizan,`,
      formData.company ? `Saya dari ${formData.company}.` : '',
      formData.message.trim() || 'Saya ingin berdiskusi mengenai proyek/peluang kolaborasi.',
      '',
      `Pengirim: ${fullName || 'Pengunjung Portfolio'}`,
      formData.email ? `Email: ${formData.email}` : '',
    ].filter(Boolean);

    const waNumber =
      process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '6281249872205';
    const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
      lines.join('\n')
    )}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <section
      id={id}
      className={cn(
        'relative w-full border-t border-hairline overflow-hidden bg-bg py-12 sm:py-16 lg:py-0 lg:h-screen lg:min-h-[600px] flex flex-col justify-center pb-24 sm:pb-28 lg:pb-0',
        className
      )}
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 md:px-8 w-full my-auto">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14 items-center">
          {/* Left Column: Monogram & Company/Personal Info */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6 sm:space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45 }}
              className="space-y-3"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-hairline bg-bg-raised text-accent font-mono text-[10px] sm:text-[11px] mb-1">
                <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                <span>LET&apos;S CONNECT</span>
              </div>
              <h2 className="font-display font-medium text-2xl xs:text-3xl sm:text-4xl text-ink leading-[1.2] tracking-tight">
                {heading}
              </h2>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="space-y-5 sm:space-y-6 pt-2"
            >
              {/* Monogram Badge */}
              <div className="flex items-center gap-3">
                <div className="relative flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-hairline bg-bg-raised shadow-md group">
                  <span className="font-mono text-sm sm:text-base font-bold text-ink group-hover:text-accent transition-colors">
                    {monogram}
                  </span>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-bg" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-sm sm:text-base text-ink leading-tight">
                    {name}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-muted font-normal mt-0.5">
                    {role}
                  </p>
                </div>
              </div>

              {/* Location & Direct Email */}
              <div className="space-y-2 text-xs sm:text-[13px] text-muted font-normal">
                <div className="flex items-center gap-2">
                  <MapPin size={14} className="text-accent shrink-0" />
                  <span>{location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail size={14} className="text-accent shrink-0" />
                  <a
                    href={`mailto:${email}`}
                    className="hover:text-ink transition-colors underline-offset-4 hover:underline"
                  >
                    {email}
                  </a>
                </div>
              </div>

              {/* Social Links */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 text-xs sm:text-sm text-muted">
                {socials.map((soc) => (
                  <a
                    key={soc.label}
                    href={soc.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 transition-colors hover:text-accent group"
                  >
                    <span>{soc.label}</span>
                    <ArrowUpRight
                      size={12}
                      className="opacity-60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                    />
                  </a>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right Column: Contact 2 Form */}
          <div className="lg:col-span-7 w-full">
            <motion.h3
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45 }}
              className="font-display font-bold text-2xl xs:text-3xl sm:text-4xl lg:text-[2.6rem] text-ink tracking-tight mb-6 sm:mb-8"
            >
              {subheading}
              <span className="text-accent">.</span>
            </motion.h3>

            <motion.form
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.15 }}
              onSubmit={handleSubmit}
              className="space-y-4 sm:space-y-5"
            >
              {/* Row 1: First name & Last name */}
              <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
                <div>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    placeholder="First name"
                    className="w-full border-b border-hairline bg-transparent pb-2.5 text-xs sm:text-sm text-ink placeholder-muted/60 outline-none transition-colors focus:border-accent"
                    required
                  />
                </div>
                <div>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    placeholder="Last name"
                    className="w-full border-b border-hairline bg-transparent pb-2.5 text-xs sm:text-sm text-ink placeholder-muted/60 outline-none transition-colors focus:border-accent"
                  />
                </div>
              </div>

              {/* Row 2: Email & Company */}
              <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
                <div>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Your email address"
                    className="w-full border-b border-hairline bg-transparent pb-2.5 text-xs sm:text-sm text-ink placeholder-muted/60 outline-none transition-colors focus:border-accent"
                    required
                  />
                </div>
                <div>
                  <input
                    type="text"
                    name="company"
                    value={formData.company}
                    onChange={handleChange}
                    placeholder="Organization / Company"
                    className="w-full border-b border-hairline bg-transparent pb-2.5 text-xs sm:text-sm text-ink placeholder-muted/60 outline-none transition-colors focus:border-accent"
                  />
                </div>
              </div>

              {/* Row 3: Message Textarea */}
              <div>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Type your message, project idea, or inquiry..."
                  rows={2}
                  className="w-full resize-none border-b border-hairline bg-transparent pb-2.5 text-xs sm:text-sm text-ink placeholder-muted/60 outline-none transition-colors focus:border-accent"
                  required
                />
              </div>

              {/* Agreement checkbox */}
              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setAgreed(!agreed)}
                  className={cn(
                    'flex h-4 w-4 sm:h-[18px] sm:w-[18px] shrink-0 items-center justify-center rounded border transition-colors cursor-pointer touch-manipulation',
                    agreed
                      ? 'border-accent bg-accent text-white'
                      : 'border-hairline bg-transparent hover:border-neutral-500'
                  )}
                  aria-label="Toggle agreement"
                >
                  {agreed && <Check size={12} strokeWidth={3} />}
                </button>
                <label
                  onClick={() => setAgreed(!agreed)}
                  className="text-[11px] sm:text-xs text-muted cursor-pointer select-none"
                >
                  I agree to send this message regarding opportunities, collaborations, or questions.
                </label>
              </div>

              {/* Feedback status message */}
              {status && (
                <div
                  className={cn(
                    'text-xs font-mono px-3 py-1.5 rounded-lg border',
                    status.type === 'error'
                      ? 'border-red-500/30 bg-red-500/10 text-red-400'
                      : status.type === 'submitting'
                      ? 'border-accent/30 bg-accent/10 text-accent-strong animate-pulse'
                      : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                  )}
                >
                  {status.message}
                </div>
              )}

              {/* Actions row */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={!agreed}
                  className={cn(
                    'inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 sm:px-8 py-2.5 sm:py-3 text-xs sm:text-sm font-medium text-white shadow-md shadow-accent/25 transition-all hover:bg-accent/90 hover:scale-[1.02] active:scale-[0.98] min-h-[42px] touch-manipulation cursor-pointer',
                    !agreed && 'opacity-50 cursor-not-allowed hover:scale-100 hover:bg-accent'
                  )}
                >
                  <Send size={14} />
                  <span>Send Message</span>
                </button>

                <button
                  type="button"
                  onClick={handleWhatsAppSend}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-hairline bg-bg-raised/70 px-4 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-medium text-muted hover:text-ink hover:border-accent/40 transition-all hover:scale-[1.02] active:scale-[0.98] min-h-[42px] touch-manipulation cursor-pointer"
                >
                  <MessageCircle size={15} className="text-emerald-400" />
                  <span>Send via WhatsApp</span>
                </button>
              </div>
            </motion.form>
          </div>
        </div>
      </div>
    </section>
  );
}
