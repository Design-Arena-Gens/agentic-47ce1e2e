"use client";

import { useMemo, useState } from "react";

type SignupFormState = {
  firstName: string;
  lastName: string;
  contact: string; // email or phone
  birthdate: string; // yyyy-mm-dd
  desiredUsername: string;
  password: string;
};

function scorePassword(password: string): number {
  if (!password) return 0;
  let score = 0;
  const letters: Record<string, number> = {};
  for (const char of password) {
    letters[char] = (letters[char] || 0) + 1;
    score += 5.0 / letters[char];
  }
  const variations = {
    digits: /\d/.test(password),
    lower: /[a-z]/.test(password),
    upper: /[A-Z]/.test(password),
    nonWords: /[^\w]/.test(password),
    length8: password.length >= 8,
    length12: password.length >= 12,
  };
  const variationCount = Object.values(variations).filter(Boolean).length;
  score += (variationCount - 1) * 10;
  return Math.min(100, Math.round(score));
}

function generateUsernameSuggestions(
  firstName: string,
  lastName: string,
  desired: string
): string[] {
  const baseParts = [
    desired,
    `${firstName}${lastName}`,
    `${firstName}_${lastName}`,
    `${firstName}.${lastName}`,
    `${firstName}${lastName.charAt(0)}`,
    `${firstName.charAt(0)}${lastName}`,
  ]
    .filter(Boolean)
    .map((s) => s.toLowerCase().replace(/\s+/g, ""));

  const year = new Date().getFullYear();
  const suffixes = [
    "",
    `${Math.floor(Math.random() * 90) + 10}`,
    `${year % 100}`,
    `${year}`,
    `${Math.floor(Math.random() * 900) + 100}`,
    "_official",
    "_real",
  ];

  const suggestions = new Set<string>();
  for (const base of baseParts) {
    for (const s of suffixes) {
      if (!base) continue;
      suggestions.add(`${base}${s}`);
      suggestions.add(`${base}${s}`.replace(/\./g, "_"));
    }
  }
  return Array.from(suggestions).slice(0, 12);
}

export default function Home() {
  const [form, setForm] = useState<SignupFormState>({
    firstName: "",
    lastName: "",
    contact: "",
    birthdate: "",
    desiredUsername: "",
    password: "",
  });
  const [copied, setCopied] = useState<"username" | "password" | null>(null);

  const strength = useMemo(() => scorePassword(form.password), [form.password]);
  const usernameCandidates = useMemo(
    () => generateUsernameSuggestions(form.firstName, form.lastName, form.desiredUsername),
    [form.firstName, form.lastName, form.desiredUsername]
  );

  const canProceed =
    form.firstName.trim().length > 0 &&
    form.lastName.trim().length > 0 &&
    form.contact.trim().length > 0 &&
    form.birthdate.trim().length > 0;

  const igSignupUrl = "https://www.instagram.com/accounts/emailsignup/";

  function handleCopy(value: string, what: "username" | "password") {
    navigator.clipboard.writeText(value).then(() => {
      setCopied(what);
      setTimeout(() => setCopied(null), 2000);
    });
  }

  return (
    <div className="min-h-screen bg-white text-zinc-900 dark:bg-black dark:text-zinc-50">
      <main className="mx-auto max-w-3xl p-6 sm:p-10">
        <h1 className="text-3xl font-semibold tracking-tight">Create Instagram Account</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Fill this quick helper, then complete signup on Instagram.
        </p>

        <section className="mt-8 grid gap-6 sm:grid-cols-2">
          <div className="space-y-4">
            <div className="grid gap-2">
              <label className="text-sm font-medium">First name</label>
              <input
                className="rounded-md border border-zinc-300 bg-white px-3 py-2 outline-none ring-0 focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950"
                placeholder="Jane"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium">Last name</label>
              <input
                className="rounded-md border border-zinc-300 bg-white px-3 py-2 outline-none ring-0 focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950"
                placeholder="Doe"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium">Email or phone</label>
              <input
                className="rounded-md border border-zinc-300 bg-white px-3 py-2 outline-none ring-0 focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950"
                placeholder="jane@example.com or +1 555 123 4567"
                value={form.contact}
                onChange={(e) => setForm({ ...form, contact: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium">Birthdate</label>
              <input
                type="date"
                className="rounded-md border border-zinc-300 bg-white px-3 py-2 outline-none ring-0 focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950"
                value={form.birthdate}
                onChange={(e) => setForm({ ...form, birthdate: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium">Desired username (optional)</label>
              <input
                className="rounded-md border border-zinc-300 bg-white px-3 py-2 outline-none ring-0 focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950"
                placeholder="jane.doe"
                value={form.desiredUsername}
                onChange={(e) => setForm({ ...form, desiredUsername: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium">Password assistant</label>
              <input
                className="rounded-md border border-zinc-300 bg-white px-3 py-2 outline-none ring-0 focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950"
                placeholder="Create a strong password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              <div className="h-2 rounded bg-zinc-200 dark:bg-zinc-800">
                <div
                  className="h-2 rounded bg-emerald-500 transition-all"
                  style={{ width: `${Math.max(6, strength)}%` }}
                />
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">Strength: {strength}/100</div>
              {form.password && (
                <button
                  type="button"
                  className="inline-flex w-max items-center gap-2 rounded-md border border-zinc-300 px-3 py-1 text-sm hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
                  onClick={() => handleCopy(form.password, "password")}
                >
                  Copy password {copied === "password" && <span>?</span>}
                </button>
              )}
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold">Username suggestions</h2>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {usernameCandidates.map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => handleCopy(u, "username")}
                    className="truncate rounded-md border border-zinc-300 px-3 py-2 text-left text-sm hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
                    title="Copy username"
                  >
                    {u} {copied === "username" && <span className="ml-1">?</span>}
                  </button>
                ))}
                {usernameCandidates.length === 0 && (
                  <div className="col-span-2 text-sm text-zinc-500">Enter your name for ideas</div>
                )}
              </div>
            </div>

            <div>
              <h2 className="text-lg font-semibold">Checklist before you sign up</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-zinc-700 dark:text-zinc-300">
                <li>Use your real birthdate to meet eligibility requirements.</li>
                <li>Pick a unique, strong password (12+ chars, mix of types).</li>
                <li>Secure your email or phone with 2FA where possible.</li>
                <li>Decide on privacy: public vs private account after signup.</li>
                <li>Save your username and recovery details securely.</li>
              </ul>
            </div>

            <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
              <h3 className="font-medium">Proceed to Instagram</h3>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                You will finish account creation on Instagram.
              </p>
              <a
                href={igSignupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-3 inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium text-white ${
                  canProceed ? "bg-blue-600 hover:bg-blue-700" : "bg-zinc-400 cursor-not-allowed"
                }`}
                aria-disabled={!canProceed}
              >
                Open Instagram sign-up
              </a>
              {!canProceed && (
                <p className="mt-2 text-xs text-zinc-500">Fill the fields on the left to enable.</p>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
