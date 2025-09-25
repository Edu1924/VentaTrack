// This file is now deprecated and will be removed in a future step.
// All data is being migrated to Firebase Firestore.

import type { User, PosDevice, Lead, Mesa } from './types';

// Mock data is kept for reference but is no longer used by the application.

export const allMesas: Mesa[] = [
    { id: 'mesa_lima', name: 'Lima', status: 'active' },
    { id: 'mesa_arequipa', name: 'Arequipa', status: 'active' },
    { id: 'mesa_chiclayo', name: 'Chiclayo', status: 'active' },
    { id: 'mesa_tarapoto', name: 'Tarapoto', status: 'inactive' },
    { id: 'MESA 1', name: 'MESA 1', status: 'active' },
    { id: 'MESA 2', name: 'MESA 2', status: 'active' },
    { id: 'MESA 3', name: 'MESA 3', status: 'active' },
];

export const allUsers: User[] = [];
export const allPosDevices: PosDevice[] = [];
export const leads: Lead[] = [];
export const teamAttendance: { [key: string]: { date: Date, name: string }[] } = {};
