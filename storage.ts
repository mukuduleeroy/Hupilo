/**
 * storage.ts
 * Typed AsyncStorage helpers for Hupilo data persistence.
 * All data is encrypted-at-rest in production via SQLCipher (future).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  APP_DATA:    'hupilo:appData:v3',
  SETTINGS:    'hupilo:settings:v3',
  ONBOARDED:   'hupilo:onboarded',
  PIN_HASH:    'hupilo:pinHash',
  LAST_SYNC:   'hupilo:lastSync',
} as const;

// ── Generic helpers ────────────────────────────────────────────────
async function getItem<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

async function setItem<T>(key: string, value: T): Promise<boolean> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

async function removeItem(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch {
    // fail silently
  }
}

// ── App data persistence ───────────────────────────────────────────
export async function loadAppData<T>(): Promise<T | null> {
  return getItem<T>(KEYS.APP_DATA);
}

export async function saveAppData<T>(data: T): Promise<boolean> {
  return setItem(KEYS.APP_DATA, data);
}

export async function clearAppData(): Promise<void> {
  await removeItem(KEYS.APP_DATA);
}

// ── Onboarding flag ────────────────────────────────────────────────
export async function hasOnboarded(): Promise<boolean> {
  const v = await getItem<boolean>(KEYS.ONBOARDED);
  return v === true;
}

export async function setOnboarded(): Promise<void> {
  await setItem(KEYS.ONBOARDED, true);
}

// ── PIN management ─────────────────────────────────────────────────
export async function getPinHash(): Promise<string | null> {
  return getItem<string>(KEYS.PIN_HASH);
}

export async function setPinHash(hash: string): Promise<void> {
  await setItem(KEYS.PIN_HASH, hash);
}

export async function clearPin(): Promise<void> {
  await removeItem(KEYS.PIN_HASH);
}

// Simple PIN hash (use bcrypt/argon2 in production)
export function hashPin(pin: string): string {
  // Basic obfuscation for demo — replace with crypto in production
  return btoa(pin + ':hupilo:salt:2024');
}

export function verifyPin(pin: string, hash: string): boolean {
  return hashPin(pin) === hash;
}

// ── Last sync timestamp ────────────────────────────────────────────
export async function getLastSync(): Promise<Date | null> {
  const ts = await getItem<number>(KEYS.LAST_SYNC);
  return ts ? new Date(ts) : null;
}

export async function setLastSync(): Promise<void> {
  await setItem(KEYS.LAST_SYNC, Date.now());
}

// ── Full wipe (for sign-out / reset) ──────────────────────────────
export async function clearAll(): Promise<void> {
  await AsyncStorage.multiRemove(Object.values(KEYS));
}
