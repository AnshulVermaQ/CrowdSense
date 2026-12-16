const venues = [
  { id: "v1", name: "Orion Mall" },
  { id: "v2", name: "Tech Park Campus" },
  { id: "v3", name: "Riverside Convention Center" },
];

const names = [
  "Aarav Sharma",
  "Ananya Iyer",
  "Kabir Singh",
  "Diya Nair",
  "Vihaan Patel",
  "Ishita Rao",
  "Arjun Mehta",
  "Meera Das",
  "Rohan Gupta",
  "Saanvi Kapoor",
];
const zones = ["North Entrance", "Food Court", "Level 2", "Cinema Lobby", "South Entrance"];
let nextAlertId = 100;

export const liveOccupancy = new Map(venues.map((venue, index) => [venue.id, 740 + index * 97]));

export function getVenues() {
  return venues;
}

function seed(input) {
  let value = [...input].reduce((sum, char) => sum + char.charCodeAt(0), 0) * 97;
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296;
    return value / 4294967296;
  };
}

function metric(value, yesterday) {
  const changePct =
    yesterday === 0 ? 0 : Number((((value - yesterday) / yesterday) * 100).toFixed(1));
  return {
    value,
    yesterday,
    changePct,
    trend: Math.abs(changePct) < 0.5 ? "flat" : changePct > 0 ? "up" : "down",
  };
}

export function occupancy(venueId) {
  const rand = seed(`${venueId}-occupancy`);
  const capacity = 1500;
  const timeline = Array.from({ length: 13 }, (_, index) => {
    const peak = Math.sin((index / 12) * Math.PI);
    return {
      time: `${String(index + 8).padStart(2, "0")}:00`,
      occupancy: Math.round(150 + peak * 900 + rand() * 120),
    };
  });
  const value = liveOccupancy.get(venueId) ?? timeline.at(-1).occupancy;
  return {
    ...metric(value, Math.round(value * 0.92)),
    capacity,
    timeline: [
      ...timeline.slice(0, -1),
      { time: new Date().toTimeString().slice(0, 5), occupancy: value },
    ],
  };
}

export function footfall(venueId) {
  const rand = seed(`${venueId}-footfall`);
  const value = Math.round(4200 + rand() * 1800);
  return metric(value, Math.round(value * (0.85 + rand() * 0.25)));
}

export function dwellTime(venueId) {
  const rand = seed(`${venueId}-dwell`);
  const value = Math.round(38 + rand() * 30);
  return metric(value, Math.round(value * (0.9 + rand() * 0.2)));
}

export function demographics(venueId) {
  const rand = seed(`${venueId}-demographics`);
  const timeline = Array.from({ length: 13 }, (_, index) => {
    const peak = Math.sin((index / 12) * Math.PI);
    return {
      time: `${String(index + 8).padStart(2, "0")}:00`,
      male: Math.round(80 + peak * 420 + rand() * 60),
      female: Math.round(70 + peak * 380 + rand() * 60),
    };
  });
  const male = timeline.reduce((total, point) => total + point.male, 0);
  const female = timeline.reduce((total, point) => total + point.female, 0);
  return {
    gender: [
      { name: "Male", value: male },
      { name: "Female", value: female },
    ],
    timeline,
    ageGroups: [
      { label: "Under 18", pct: 14 },
      { label: "18–34", pct: 43 },
      { label: "35–54", pct: 29 },
      { label: "55+", pct: 14 },
    ],
  };
}

export function entries() {
  const now = Date.now();
  return Array.from({ length: 60 }, (_, index) => {
    const entered = new Date(now - (index * 37 + 10) * 60000);
    const inside = index % 4 === 0;
    const dwellMinutes = 20 + ((index * 13) % 115);
    return {
      id: `entry-${index + 1}`,
      name: names[index % names.length],
      gender: index % 2 === 0 ? "Male" : "Female",
      entryTime: entered.toISOString(),
      exitTime: inside ? null : new Date(entered.getTime() + dwellMinutes * 60000).toISOString(),
      dwellMinutes: inside ? Math.round((now - entered.getTime()) / 60000) : dwellMinutes,
      status: inside ? "Inside" : "Exited",
    };
  });
}

export function makeAlert(venueId) {
  const venue = venues.find((item) => item.id === venueId) ?? venues[0];
  const kind = Math.random() > 0.48 ? "entry" : "exit";
  return {
    id: `alert-${nextAlertId++}`,
    kind,
    visitor: names[Math.floor(Math.random() * names.length)],
    zone: zones[Math.floor(Math.random() * zones.length)],
    site: venue.name,
    severity: Math.random() > 0.9 ? "critical" : Math.random() > 0.62 ? "warning" : "info",
    timestamp: new Date().toISOString(),
  };
}
