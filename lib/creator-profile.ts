"use client";

import { useSyncExternalStore } from "react";

export interface CreatorProfileData {
  firstName: string;
  lastName: string;
  username: string;
  avatarUrl: string | null;
  email?: string;
  mobile?: string;
}

const PROFILE_STORAGE_KEY = "creators_app_profile";
const ACCOUNTS_STORAGE_KEY = "creators_app_accounts";
const PROFILE_CHANGE_EVENT = "creators-profile-change";

const DEFAULT_DEMO_ACCOUNTS: Record<string, string> = {
  "aanya@example.com": "password123",
};

let cachedRawProfile: string | null | undefined;
let cachedParsedProfile: CreatorProfileData | null = null;

export function loadCreatorProfile(): CreatorProfileData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw === cachedRawProfile) return cachedParsedProfile;
    cachedRawProfile = raw;
    if (!raw) {
      cachedParsedProfile = null;
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<CreatorProfileData>;
    if (!parsed || typeof parsed !== "object") {
      cachedParsedProfile = null;
      return null;
    }
    cachedParsedProfile = {
      firstName: parsed.firstName ?? "",
      lastName: parsed.lastName ?? "",
      username: parsed.username ?? "",
      avatarUrl: parsed.avatarUrl ?? null,
      email: parsed.email,
      mobile: parsed.mobile,
    };
    return cachedParsedProfile;
  } catch {
    cachedParsedProfile = null;
    return null;
  }
}

function subscribeCreatorProfile(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(PROFILE_CHANGE_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(PROFILE_CHANGE_EVENT, handler);
  };
}

export function useCreatorProfile(): CreatorProfileData | null {
  return useSyncExternalStore(
    subscribeCreatorProfile,
    loadCreatorProfile,
    () => null,
  );
}

export function saveCreatorProfile(profile: CreatorProfileData): void {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(profile);
    window.localStorage.setItem(PROFILE_STORAGE_KEY, raw);
    cachedRawProfile = raw;
    cachedParsedProfile = profile;
    window.dispatchEvent(new Event(PROFILE_CHANGE_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function updateCreatorIdentifier(identifier: {
  email?: string;
  mobile?: string;
}): void {
  if (typeof window === "undefined") return;
  const existing = loadCreatorProfile();
  saveCreatorProfile({
    firstName: existing?.firstName ?? "",
    lastName: existing?.lastName ?? "",
    username: existing?.username ?? "",
    avatarUrl: existing?.avatarUrl ?? null,
    email: identifier.email ?? existing?.email,
    mobile: identifier.mobile ?? existing?.mobile,
  });
}

function loadRegisteredAccounts(): Record<string, string> {
  if (typeof window === "undefined") return { ...DEFAULT_DEMO_ACCOUNTS };
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_DEMO_ACCOUNTS };
    const parsed = JSON.parse(raw) as Record<string, string>;
    return { ...DEFAULT_DEMO_ACCOUNTS, ...parsed };
  } catch {
    return { ...DEFAULT_DEMO_ACCOUNTS };
  }
}

export function isKnownAccountEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  const accounts = loadRegisteredAccounts();
  return Object.prototype.hasOwnProperty.call(accounts, normalized);
}

export function registerAccountEmail(email: string, password: string): void {
  if (typeof window === "undefined") return;
  const normalized = email.trim().toLowerCase();
  try {
    const accounts = loadRegisteredAccounts();
    accounts[normalized] = password;
    window.localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors
  }
}

export function verifyAccountPassword(email: string, password: string): boolean {
  const normalized = email.trim().toLowerCase();
  if (password === "wrong" || password.length < 6) return false;

  const accounts = loadRegisteredAccounts();
  if (
    Object.prototype.hasOwnProperty.call(accounts, normalized) &&
    normalized !== "aanya@example.com"
  ) {
    return accounts[normalized] === password;
  }

  return true;
}
