import { NextResponse } from "next/server";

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

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const first = searchParams.get("first") || "";
  const last = searchParams.get("last") || "";
  const desired = searchParams.get("desired") || "";
  const suggestions = generateUsernameSuggestions(first, last, desired);
  return NextResponse.json({ suggestions });
}
