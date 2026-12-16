// Local mock data generators. Everything here is deterministic (seeded) so the
// UI is stable between reloads. Delete this file once real APIs are wired up.
import type { CrowdAlert, EntryRecord, Venue } from "@/types";

export const VENUES: Venue[] = [
  { id: "v1", name: "Central Mall — Mumbai" },
  { id: "v2", name: "Phoenix Arena — Pune" },
  { id: "v3", name: "Expo Center — Bengaluru" },
];

export const ZONES = ["Main Gate", "Food Court", "Hall A", "Hall B", "Parking Exit", "East Wing"];

export function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const MALE = [
  "Aarav Sharma",
  "Rohan Mehta",
  "Vikram Singh",
  "Arjun Nair",
  "Kabir Khan",
  "Ishaan Gupta",
  "Aditya Rao",
  "Karan Malhotra",
  "Siddharth Iyer",
  "Rahul Verma",
  "Dev Patel",
  "Nikhil Joshi",
  "Manish Reddy",
  "Yash Kapoor",
  "Omar Sheikh",
  "Pranav Das",
  "Harsh Agarwal",
  "Neil Fernandes",
  "Tarun Bose",
  "Varun Pillai",
  "Daniel Thomas",
  "Rajat Saxena",
];
const FEMALE = [
  "Ananya Iyer",
  "Priya Nair",
  "Sneha Kulkarni",
  "Diya Menon",
  "Kavya Reddy",
  "Meera Joshi",
  "Riya Sen",
  "Aisha Khan",
  "Pooja Shah",
  "Neha Bansal",
  "Tanvi Desai",
  "Ishita Roy",
  "Sara D'Souza",
  "Nisha Verma",
  "Lakshmi Rao",
  "Zoya Mirza",
  "Simran Kaur",
  "Aditi Chawla",
  "Fatima Ansari",
  "Shreya Ghosh",
  "Maya Pillai",
];

export function buildEntries(now = new Date()): EntryRecord[] {
  const rand = seeded(42);
  const records: EntryRecord[] = [];
  const all = [
    ...MALE.map((n) => [n, "Male"] as const),
    ...FEMALE.map((n) => [n, "Female"] as const),
  ];
  for (let i = 0; i < 48; i++) {
    const pair = all[i % all.length];
    if (!pair) continue;
    const [name, gender] = pair;
    const daysAgo = Math.floor(rand() * 7);
    const entry = new Date(now);
    entry.setDate(entry.getDate() - daysAgo);
    entry.setHours(9 + Math.floor(rand() * 11), Math.floor(rand() * 60), 0, 0);
    const inside = daysAgo === 0 && rand() < 0.45 && entry < now;
    const dwell = 10 + Math.floor(rand() * 170);
    const exit = inside ? null : new Date(entry.getTime() + dwell * 60000);
    const dwellMinutes = inside
      ? Math.max(1, Math.round((now.getTime() - entry.getTime()) / 60000))
      : dwell;
    records.push({
      id: `E-${(1000 + i).toString()}`,
      name,
      gender,
      entryTime: entry.toISOString(),
      exitTime: exit ? exit.toISOString() : null,
      dwellMinutes,
      status: inside ? "Inside" : "Exited",
    });
  }
  return records.sort((a, b) => b.entryTime.localeCompare(a.entryTime));
}

let alertCounter = 0;
export function makeAlert(rand: () => number, venueName: string, at = new Date()): CrowdAlert {
  const names = [...MALE, ...FEMALE];
  const r = rand();
  alertCounter += 1;
  return {
    id: `A-${at.getTime()}-${alertCounter}`,
    kind: rand() < 0.55 ? "entry" : "exit",
    visitor: names[Math.floor(rand() * names.length)] ?? "Visitor",
    zone: ZONES[Math.floor(rand() * ZONES.length)] ?? "Main Gate",
    site: venueName,
    severity: r < 0.12 ? "critical" : r < 0.35 ? "warning" : "info",
    timestamp: at.toISOString(),
  };
}
