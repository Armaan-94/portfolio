"use client";

import { profile } from "@/content";
import { useContactForm } from "@/lib/useContactForm";
import { Section } from "./Section";
import {
  MailIcon,
  GitHubIcon,
  LinkedInIcon,
  LeetCodeIcon,
  ArrowRightIcon,
  SpinnerIcon,
} from "./Icons";

const LINKS = [
  { label: "GitHub", href: profile.links.github, Icon: GitHubIcon },
  { label: "LinkedIn", href: profile.links.linkedin, Icon: LinkedInIcon },
  { label: "LeetCode", href: profile.links.leetcode, Icon: LeetCodeIcon },
];

export function Contact() {
  // Behaviour is shared across every theme; only this markup is the default
  // theme's. See src/lib/useContactForm.ts.
  const {
    name,
    setName,
    email,
    setEmail,
    message,
    setMessage,
    company,
    setCompany,
    status,
    errorMsg,
    errorRef,
    onSubmit,
    onMessageKeyDown,
    reset,
  } = useContactForm();

  return (
    <Section
      id="contact"
      tone="coral"
      eyebrow="05 / Let’s connect"
      title="Let’s build something meaningful."
      intro="Open to software engineering roles from 2026. The fastest way to reach me is email. I read everything."
    >
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <a
            href={`mailto:${profile.email}`}
            className="ap-link font-display text-lg font-medium break-all sm:text-2xl"
          >
            <MailIcon width={22} height={22} className="shrink-0" />
            {profile.email}
          </a>
          <ul className="mt-4 flex flex-wrap gap-x-6">
            {LINKS.map(({ label, href, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="ap-link font-semibold"
                >
                  <Icon width={18} height={18} />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-7">
          {status === "success" ? (
            <div role="status">
              <h3 className="ap-h3">Message sent</h3>
              <p className="mt-3 max-w-md">
                Thanks for reaching out. It landed in my inbox and I&rsquo;ll
                get back to you soon.
              </p>
              <button
                type="button"
                onClick={reset}
                className="ap-btn ap-btn-graphite mt-6"
              >
                Send another
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  id="name"
                  label="Name"
                  value={name}
                  onChange={setName}
                  autoComplete="name"
                />
                <Field
                  id="email"
                  label="Email"
                  type="email"
                  value={email}
                  onChange={setEmail}
                  autoComplete="email"
                  spellCheck={false}
                />
              </div>
              <div className="mt-5">
                <label htmlFor="message" className="ap-label">
                  Message
                </label>
                <textarea
                  id="message"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={onMessageKeyDown}
                  className="ap-field mt-2 resize-y"
                  placeholder="Tell me what you’re building…"
                />
              </div>

              {/* Honeypot: hidden from humans, catches bots. Never fill it. */}
              <div
                aria-hidden
                className="pointer-events-none absolute left-[-9999px] h-0 w-0 overflow-hidden"
              >
                <label>
                  Company
                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={status === "sending"}
                className="ap-btn ap-btn-graphite mt-6"
              >
                {status === "sending" ? (
                  <SpinnerIcon width={16} height={16} />
                ) : null}
                Send message
                {status !== "sending" ? (
                  <ArrowRightIcon width={18} height={18} />
                ) : null}
              </button>

              {status === "error" ? (
                <p
                  ref={errorRef}
                  tabIndex={-1}
                  aria-live="polite"
                  className="mt-4 flex gap-2 font-bold"
                >
                  <span aria-hidden>!</span>
                  {errorMsg}
                </p>
              ) : (
                <p className="mt-4 text-sm">
                  Sends straight to my inbox. Your details aren&rsquo;t stored.
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </Section>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  type = "text",
  autoComplete,
  spellCheck,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  autoComplete: string;
  spellCheck?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="ap-label">
        {label}
      </label>
      <input
        id={id}
        type={type}
        inputMode={type === "email" ? "email" : undefined}
        required
        autoComplete={autoComplete}
        spellCheck={spellCheck}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="ap-field mt-2"
      />
    </div>
  );
}
