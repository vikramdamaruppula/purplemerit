"use client";

import { useSyncExternalStore } from "react";
import type { DayAvailability } from "@/components/features/WeeklyHoursEditor";

export interface BookingRequestItem {
  id: string;
  name: string;
  initials: string;
  handle: string;
  memberSince: string;
  tag: string;
  audience: "fans" | "brands";
  callType: "Video" | "Voice";
  duration: string;
  price: string;
  respondWithin: string;
  schedule: string;
  conflictNotice?: string;
  paymentNote: string;
  message: string;
}

export interface UpcomingCallItem {
  id: string;
  dayLabel: string;
  dayNumber: string;
  year?: number;
  month?: number;
  dayOfMonth?: number;
  isToday?: boolean;
  name: string;
  initials: string;
  timeRange: string;
  callType: "Video" | "Voice";
  duration: string;
  price: string;
  status: "join-open" | "live" | "scheduled";
  countdownText?: string;
}

export interface UnavailableRangeItem {
  id: string;
  year: number;
  /** 0-indexed month (0 = Jan, 9 = Oct, 11 = Dec) */
  month: number;
  startDay: number;
  endDay: number;
  monthLabel: string;
  daysLabel: string;
  title: string;
  subtitle: string;
}

export interface BookingRulesState {
  breakBetween: string;
  noticeBefore: string;
  bookUpTo: string;
}

export interface PricingState {
  video30Price: string;
  voice15Price: string;
  brand30Price: string;
}

export type CallNotificationMode = "upcoming" | "live" | "hidden";

export interface BookingsStoreState {
  setupComplete: boolean;
  timezone: string;
  weeklyHours: DayAvailability[];
  unavailableDays: UnavailableRangeItem[];
  bookingRules: BookingRulesState;
  pricing: PricingState;
  requests: BookingRequestItem[];
  upcomingCalls: UpcomingCallItem[];
  notificationMode: CallNotificationMode;
}

const STORAGE_KEY = "creators_app_bookings_state_v3";
const CHANGE_EVENT = "creators-bookings-change";

export const DEFAULT_WEEKLY_HOURS: DayAvailability[] = [
  {
    day: "Monday",
    enabled: true,
    slots: ["10:00 AM – 1:00 PM", "3:00 – 6:00 PM"],
  },
  {
    day: "Tuesday",
    enabled: true,
    slots: ["10:00 AM – 1:00 PM", "2:00 – 6:00 PM"],
  },
  {
    day: "Wednesday",
    enabled: true,
    slots: ["10:00 AM – 6:00 PM"],
  },
  {
    day: "Thursday",
    enabled: true,
    slots: ["11:00 AM – 1:00 PM", "2:00 – 6:00 PM"],
  },
  {
    day: "Friday",
    enabled: true,
    slots: ["10:00 AM – 4:00 PM"],
  },
  {
    day: "Saturday",
    enabled: true,
    slots: ["11:00 AM – 2:00 PM"],
  },
  {
    day: "Sunday",
    enabled: false,
    slots: [],
  },
];

export const DEFAULT_BOOKING_RULES: BookingRulesState = {
  breakBetween: "15 min",
  noticeBefore: "24 hours",
  bookUpTo: "30 days ahead",
};

export const INITIAL_BOOKINGS_STATE: BookingsStoreState = {
  setupComplete: false,
  timezone: "Asia/Kolkata (IST)",
  weeklyHours: DEFAULT_WEEKLY_HOURS,
  unavailableDays: [
    {
      id: "unavail-1",
      year: 2026,
      month: 9,
      startDay: 15,
      endDay: 18,
      monthLabel: "OCT",
      daysLabel: "15–18",
      title: "Travelling",
      subtitle: "Unavailable all day",
    },
  ],
  bookingRules: DEFAULT_BOOKING_RULES,
  pricing: {
    video30Price: "₹1,500",
    voice15Price: "₹800",
    brand30Price: "₹3,000",
  },
  requests: [
    {
      id: "req-priya",
      name: "Priya Sharma",
      initials: "P",
      handle: "@priya.wellness",
      memberSince: "Fan since Aug 2026",
      tag: "First-time booking",
      audience: "fans",
      callType: "Video",
      duration: "30 min",
      price: "₹1,500",
      respondWithin: "Respond in 22h",
      schedule: "Thu, Oct 8 · 4:00 – 4:30 PM",
      conflictNotice:
        "1 other request for this time · the first one you accept gets the slot",
      paymentNote:
        "Held safely until you accept. Refunded to Priya automatically if you decline.",
      message:
        "Excited to chat about my wellness routine — first time booking! I'd love tips on building a morning habit.",
    },
    {
      id: "req-rohan",
      name: "Rohan Mehta",
      initials: "R",
      handle: "@rohan.lifts",
      memberSince: "Fan since Mar 2026",
      tag: "Booked 2 calls before",
      audience: "fans",
      callType: "Voice",
      duration: "15 min",
      price: "₹800",
      respondWithin: "Respond in 40h",
      schedule: "Fri, Oct 9 · 11:00 – 11:15 AM",
      paymentNote:
        "Held safely until you accept. Refunded to Rohan automatically if you decline.",
      message: "Quick fitness Q&A, following up on your last reel.",
    },
    {
      id: "req-zomato",
      name: "Zomato Partnerships",
      initials: "Z",
      handle: "@zomato.in",
      memberSince: "Brand partner",
      tag: "Paid campaign enquiry",
      audience: "brands",
      callType: "Video",
      duration: "30 min",
      price: "₹3,000",
      respondWithin: "Respond in 18h",
      schedule: "Sat, Oct 10 · 3:00 – 3:30 PM",
      paymentNote:
        "Held safely until you accept. Refunded to Zomato automatically if you decline.",
      message:
        "We'd love to discuss an October festive reel + story deliverables package.",
    },
  ],
  upcomingCalls: [
    {
      id: "call-kabir",
      dayLabel: "TODAY",
      dayNumber: "5",
      year: 2026,
      month: 9,
      dayOfMonth: 5,
      isToday: true,
      name: "Kabir Singh",
      initials: "K",
      timeRange: "4:00 – 4:30 PM",
      callType: "Video",
      duration: "30 min",
      price: "₹1,500",
      status: "join-open",
      countdownText: "Starts in 8 min",
    },
    {
      id: "call-ananya",
      dayLabel: "WED",
      dayNumber: "21",
      year: 2026,
      month: 9,
      dayOfMonth: 21,
      name: "Ananya Rao",
      initials: "A",
      timeRange: "6:00 – 6:15 PM",
      callType: "Voice",
      duration: "15 min",
      price: "₹800",
      status: "scheduled",
    },
    {
      id: "call-meera",
      dayLabel: "THU",
      dayNumber: "22",
      year: 2026,
      month: 9,
      dayOfMonth: 22,
      name: "Meera Iyer",
      initials: "M",
      timeRange: "2:00 – 2:30 PM",
      callType: "Video",
      duration: "30 min",
      price: "₹1,500",
      status: "scheduled",
    },
  ],
  notificationMode: "upcoming",
};

let cachedRaw: string | null | undefined;
let cachedState: BookingsStoreState = INITIAL_BOOKINGS_STATE;

export function getBookingsState(): BookingsStoreState {
  if (typeof window === "undefined") return INITIAL_BOOKINGS_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedState;
    cachedRaw = raw;
    if (!raw) {
      cachedState = INITIAL_BOOKINGS_STATE;
      return cachedState;
    }
    const parsed = JSON.parse(raw) as Partial<BookingsStoreState>;
    cachedState = {
      ...INITIAL_BOOKINGS_STATE,
      ...parsed,
      bookingRules: {
        ...DEFAULT_BOOKING_RULES,
        ...(parsed.bookingRules ?? {}),
      },
      pricing: {
        ...INITIAL_BOOKINGS_STATE.pricing,
        ...(parsed.pricing ?? {}),
      },
    };
    return cachedState;
  } catch {
    cachedState = INITIAL_BOOKINGS_STATE;
    return cachedState;
  }
}

export function setBookingsState(
  updater:
    | BookingsStoreState
    | ((prev: BookingsStoreState) => BookingsStoreState),
): void {
  if (typeof window === "undefined") return;
  const prev = getBookingsState();
  const next = typeof updater === "function" ? updater(prev) : updater;
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedState = next;
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

function subscribeBookings(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(CHANGE_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(CHANGE_EVENT, handler);
  };
}

export function useBookingsState(): BookingsStoreState {
  return useSyncExternalStore(
    subscribeBookings,
    getBookingsState,
    () => INITIAL_BOOKINGS_STATE,
  );
}
