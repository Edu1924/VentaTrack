// This file is now deprecated. All data is being read from Firebase Firestore.
import type { User, PosDevice, Lead, Mesa } from './types';

// Mock data is kept for reference but is no longer used by the application.

export const allMesas: Mesa[] = [];
export const allUsers: User[] = [];
export const allPosDevices: PosDevice[] = [];
export const leads: Lead[] = [];
export const teamAttendance: { [key: string]: { date: Date, name: string }[] } = {};
