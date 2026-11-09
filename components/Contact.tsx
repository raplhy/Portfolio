"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { profile } from "@/lib/data";
import { cn } from "@/lib/utils";
import TextScatter from "@/components/text-scatter";

export interface ContactProps {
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

export default function Contact({
  name = profile.name,
  email = profile.email,
  className,
  id = "contact",
}: ContactProps) {
  const [agreed, setAgreed] = React.useState(true);
  const [formData, setFormData] = React.useState({
    firstName: "",
    lastName: "",
    email: "",
    message: "",
  });
  const [status, setStatus] = React.useState<{
    type: "success" | "error" | "submitting";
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

    const fullName = `${formData.firstName} ${formData.lastName}`.trim();
    if (!fullName) {
      setStatus({ type: "error", message: "Please enter your name." });
      return;
    }

    if (!formData.email.trim()) {
      setStatus({ type: "error", message: "Please enter your email address." });
      return;
    }

    if (!formData.message.trim()) {
      setStatus({ type: "error", message: "Please type a message before sending." });
      return;
    }

    if (!agreed) {
      setStatus({ type: "error", message: "Please agree to the contact permission." });
      return;
    }

    setStatus({ type: "submitting", message: "Preparing your email client…" });

    const subject = encodeURIComponent(`Portfolio Inquiry - ${fullName}`);

    const bodyLines = [
      `Hi ${name},`,
      "",
      formData.message.trim(),
      "",
      "---",
      `Sender: ${fullName}`,
      `Email: ${formData.email.trim()}`,
    ].filter(Boolean);

    const mailtoUrl = `mailto:${email}?subject=${subject}&body=${encodeURIComponent(
      bodyLines.join("\n")
    )}`;

    setTimeout(() => {
      window.location.href = mailtoUrl;
      setStatus({
        type: "success",
        message: "Your email client has been opened with your pre-filled message.",
      });
    }, 350);
  };

  return (
    <section
      id={id}
      className={cn(
        "relative w-full border-t border-hairline overflow-hidden bg-black text-white pt-12 sm:pt-16 pb-16 sm:pb-24 lg:pb-32",
        className
      )}
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-8 relative">
        <h2 className="sr-only">Contact — Reach Us</h2>

        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="w-full relative select-none z-0"
        >
          <TextScatter
            text="CONTACT"
            as="div"
            velocity={180}
            rotation={60}
            scale={1.12}
            returnAfter={0.8}
            duration={1.8}
            className="w-full flex justify-between items-baseline font-['Bebas_Neue',Impact,'Arial_Narrow',sans-serif] text-white text-[25vw] sm:text-[23.5vw] lg:text-[21.5vw] leading-[0.82] tracking-tight uppercase select-none overflow-visible"
            letterClassName="cursor-pointer transition-colors hover:text-white/90"
          />
        </motion.div>

        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.65, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full lg:w-[71.5%] ml-auto mt-[-10%] sm:mt-[-12%] lg:mt-[-15.8%] bg-[#1c7a3c] text-white p-6 sm:p-10 lg:p-14 shadow-2xl"
        >
          <div className="text-[11px] sm:text-xs font-bold tracking-[0.22em] uppercase text-white/90 mb-8 sm:mb-12 select-none">
            REACH US
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-14 items-start">
              <div className="space-y-6 sm:space-y-8">
                <div>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    placeholder="First Name"
                    className="w-full bg-transparent border-b border-white/40 pb-2.5 text-sm sm:text-base text-white placeholder-white/80 outline-none transition-colors focus:border-white"
                    required
                  />
                </div>

                <div>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    placeholder="Last Name"
                    className="w-full bg-transparent border-b border-white/40 pb-2.5 text-sm sm:text-base text-white placeholder-white/80 outline-none transition-colors focus:border-white"
                  />
                </div>

                <div>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Email"
                    className="w-full bg-transparent border-b border-white/40 pb-2.5 text-sm sm:text-base text-white placeholder-white/80 outline-none transition-colors focus:border-white"
                    required
                  />
                </div>

                <div className="flex items-start gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setAgreed(!agreed)}
                    className={cn(
                      "h-4 w-4 shrink-0 rounded-none border transition-colors cursor-pointer touch-manipulation mt-0.5 flex items-center justify-center",
                      agreed
                        ? "border-white bg-white text-[#1c7a3c]"
                        : "border-white/60 bg-transparent hover:border-white"
                    )}
                    aria-label="Toggle agreement"
                  >
                    {agreed && <Check size={12} strokeWidth={3.5} />}
                  </button>
                  <label
                    onClick={() => setAgreed(!agreed)}
                    className="text-[11px] sm:text-xs text-white/90 leading-snug cursor-pointer select-none"
                  >
                    I give {name} permission to contact me at this email address.
                  </label>
                </div>
              </div>

              <div className="flex flex-col justify-between h-full space-y-6 sm:space-y-8">
                <div>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Type your message here"
                    rows={3}
                    className="w-full bg-transparent border-b border-white/40 pb-2.5 text-sm sm:text-base text-white placeholder-white/80 outline-none transition-colors focus:border-white resize-none"
                    required
                  />
                </div>

                <div className="space-y-6 pt-2">
                  <div className="space-y-1.5 text-[10px] sm:text-[11px] text-white/70 leading-relaxed">
                    <p>
                      This site is protected by reCAPTCHA and the Google{" "}
                      <span className="underline cursor-pointer hover:text-white transition-colors">
                        Privacy Policy
                      </span>{" "}
                      and{" "}
                      <span className="underline cursor-pointer hover:text-white transition-colors">
                        Terms of Service
                      </span>{" "}
                      apply.
                    </p>
                    <p>
                      For information on how to unsubscribe, please review our{" "}
                      <span className="underline cursor-pointer hover:text-white transition-colors">
                        privacy policy
                      </span>
                      .
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                    {status ? (
                      <div
                        className={cn(
                          "text-xs px-3 py-1.5 rounded border",
                          status.type === "error"
                            ? "border-red-300 bg-red-950/40 text-red-100"
                            : status.type === "submitting"
                              ? "border-white/40 bg-white/10 text-white animate-pulse"
                              : "border-white/50 bg-white/20 text-white font-medium"
                        )}
                      >
                        {status.message}
                      </div>
                    ) : (
                      <div />
                    )}

                    <button
                      type="submit"
                      disabled={status?.type === "submitting"}
                      className="inline-flex items-center justify-center gap-4 rounded-full border border-white/90 bg-transparent px-8 py-2.5 text-sm font-medium text-white transition-all hover:bg-white hover:text-[#1c7a3c] active:scale-95 touch-manipulation cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ml-auto"
                    >
                      <span>Send</span>
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
