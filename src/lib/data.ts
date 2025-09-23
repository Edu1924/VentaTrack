
import type { User, PosDevice, Lead, Mesa } from './types';
import { getActiveUserId } from './session';


const adminUser: User = {
  id: 'usr_admin',
  name: 'Juan Pérez (Admin)',
  email: 'admin@example.com',
  password: 'password123',
  avatarUrl: 'https://picsum.photos/seed/1/100/100',
  role: 'Administrator',
  status: 'active',
  mesa: 'Lima',
  dni: '12345678',
  phone: '987654321',
  address: 'Av. Principal 123, San Borja, Lima',
  startDate: '2022-01-15T00:00:00Z',
};

export const allMesas: Mesa[] = [
    { id: 'mesa_lima', name: 'Lima', status: 'active' },
    { id: 'mesa_arequipa', name: 'Arequipa', status: 'active' },
    { id: 'mesa_chiclayo', name: 'Chiclayo', status: 'active' },
    { id: 'mesa_tarapoto', name: 'Tarapoto', status: 'inactive' },
];

export const allUsers: User[] = [
    adminUser,
    // HR
    { 
      id: 'usr_6', name: 'Laura Martinez (RRHH)', email: 'hr@example.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/6/100/100', role: 'HR', mesa: 'Lima', status: 'active',
      dni: '66778899', phone: '922334455', address: 'Av. La Marina 505, San Miguel, Lima', startDate: '2021-11-01T00:00:00Z'
    },
    // --- COMMERCIAL TEAMS ---
    // COORDINATOR LIMA (manages supervisor Maria Rodriguez)
    { 
      id: 'usr_coord_1', name: 'Claudia Jimenez (Coord.)', email: 'coordinator@example.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/10/100/100', role: 'Coordinator', mesa: 'Lima', 
      team: ['usr_4'], // Manages supervisor Maria Rodriguez by ID
      status: 'active',
      dni: '87654321', phone: '912345678', address: 'Av. Arequipa 456, Miraflores, Lima', startDate: '2022-03-01T00:00:00Z'
    },
    // SUPERVISOR LIMA (managed by Claudia Jimenez)
    { 
      id: 'usr_4', name: 'Maria Rodriguez (Sup.)', email: 'supervisor.lima@example.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/4/100/100', role: 'Supervisor', mesa: 'Lima', 
      supervisorId: 'usr_coord_1',
      status: 'active',
      dni: '11223344', phone: '998877665', address: 'Calle Las Begonias 789, San Isidro, Lima', startDate: '2022-05-10T00:00:00Z'
    },
    // EXECUTIVES LIMA (managed by Maria Rodriguez)
    { 
      id: 'usr_2', name: 'Ana García (Ejec.)', email: 'executive.ana@example.com', password: 'password122',
      avatarUrl: 'https://picsum.photos/seed/2/100/100', role: 'Executive', mesa: 'Lima', status: 'active',
      supervisorId: 'usr_4',
      dni: '22334455', phone: '911223344', address: 'Jr. de la Unión 101, Cercado de Lima, Lima', startDate: '2023-01-20T00:00:00Z'
    },
    { 
      id: 'usr_3', name: 'Carlos Ray (Ejec.)', email: 'executive.carlos@example.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/3/100/100', role: 'Executive', mesa: 'Lima', status: 'inactive',
      supervisorId: 'usr_4',
      dni: '33445566', phone: '955667788', address: 'Av. Angamos 202, Surquillo, Lima', startDate: '2023-02-15T00:00:00Z'
    },
    // SUPERVISOR AREQUIPA
    { 
      id: 'usr_sup_2', name: 'Andrés Iniesta (Sup.)', email: 'supervisor.arequipa@example.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/7/100/100', role: 'Supervisor', mesa: 'Arequipa', 
      status: 'active',
      dni: '44556677', phone: '944556677', address: 'Calle Mercaderes 303, Arequipa', startDate: '2022-08-01T00:00:00Z'
    },
    // EXECUTIVE AREQUIPA (managed by Andrés Iniesta)
    { 
      id: 'usr_5', name: 'Pedro Pascal (Ejec.)', email: 'executive.pedro@example.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/5/100/100', role: 'Executive', mesa: 'Arequipa', status: 'active',
      supervisorId: 'usr_sup_2',
      dni: '55667788', phone: '933445566', address: 'Urb. Yanahuara 404, Arequipa', startDate: '2023-03-10T00:00:00Z'
    },
    // UNASSIGNED EXECUTIVE
    { 
      id: 'usr_8', name: 'Sofia Vergara (Ejec.)', email: 'executive.sofia@example.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/8/100/100', role: 'Executive', mesa: 'Chiclayo', status: 'active',
      dni: '77889900', phone: '911223344', address: 'Calle Balta 606, Chiclayo', startDate: '2023-05-01T00:00:00Z'
    },
];

// Main user for the session
// We can't determine the user on the server, so we'll have a function to get it on the client.
export let user: User = allUsers[0]; 

export function getCurrentUser(): User {
    if (typeof window !== 'undefined') {
        const activeUserId = getActiveUserId();
        const foundUser = allUsers.find(u => u.id === activeUserId);
        if (foundUser) {
            user = foundUser;
            return foundUser;
        }
    }
    // Default to the first user if no active user is found or if on the server.
    user = allUsers[0];
    return user;
}

// Current date: ~September 2024 for mock data context
export const posDevices: PosDevice[] = [
  // Device sold in September (M0) - eligible for Sale commission in Oct.
  {
    id_merchant: '200000000000950',
    num_serie: 'P3C3240301022558',
    producto: 'CULQIFULL',
    oferta: 59,
    nbr_comercial: 'YUPI INDOOR PLAYGROUND SAC',
    saleDate: '2024-09-05T10:00:00Z', 
    gpv_m0: 1227.0, // Sept
    trx_m0: 29.0,
    gpv_m1: 0.0, // Oct
    trx_m1: 0.0,
    gpv_m2: 0.0, // Nov
    trx_m2: 0.0,
    gpv_m3: 0.0, // Dec
    trx_m3: 0.0,
    gpv_m0_15d: 1227.0,
    assignedTo: 'Carlos Ray (Ejec.)', 
    assignmentStatus: 'Accepted',
    mesa: 'Lima',
  },
  // Device sold in July (M2) - eligible for M0+M1 commission in Sept, and M2 commission in Oct.
  {
    id_merchant: '214353',
    num_serie: 'P3C3240301004679',
    producto: 'CULQIFULL',
    oferta: 49,
    nbr_comercial: 'MV AGUSTA',
    saleDate: '2024-07-15T10:00:00Z', 
    gpv_m0: 1500.0, // July
    trx_m0: 20.0,
    gpv_m0_15d: 1350.0,
    gpv_m1: 1800.0, // Aug
    trx_m1: 25.0,
    gpv_m2: 350.0, // Sept (low activity, will cause reversion)
    trx_m2: 4.0,
    gpv_m3: 0.0, // Oct
    trx_m3: 0.0,
    assignedTo: 'Ana García (Ejec.)',
    assignmentStatus: 'Pending Acceptance',
    mesa: 'Lima',
  },
  // Device sold in August (M1) - eligible for Sale commission in Sept.
  {
    id_merchant: '104354',
    num_serie: 'P3C3240301004680',
    producto: 'CULQIMINI',
    oferta: 29,
    nbr_comercial: 'LA BODEGA DE PEPE',
    saleDate: '2024-08-20T10:00:00Z',
    gpv_m0: 1250.50, // Aug
    trx_m0: 30,
    gpv_m0_15d: 1250.50,
    gpv_m1: 950.0, // Sept
    trx_m1: 25,
    gpv_m2: 0.0, // Oct
    trx_m2: 0.0,
    gpv_m3: 0.0, // Nov
    trx_m3: 0.0,
    assignedTo: 'Maria Rodriguez (Sup.)', 
    assignmentStatus: 'Accepted',
    mesa: 'Lima',
  },
  // Device sold in July (M2) - strong performance
  {
    id_merchant: '10456789012',
    num_serie: 'P3C3240301004681',
    producto: 'CULQIFULL',
    oferta: 59,
    nbr_comercial: 'FASHION BOUTIQUE',
    saleDate: '2024-07-01T10:00:00Z', 
    gpv_m0: 2500.00, // July
    gpv_m0_15d: 1300,
    trx_m0: 50,
    gpv_m1: 3000.00, // August
    trx_m1: 60,
    gpv_m2: 2800.00, // September
    trx_m2: 55,
    gpv_m3: 0.0, // October
    trx_m3: 0,
    assignedTo: 'Pedro Pascal (Ejec.)', 
    assignmentStatus: 'Accepted',
    mesa: 'Arequipa',
  },
  // Device sold in September (M0) - inactive
  {
    id_merchant: '214356',
    num_serie: 'P3C3240301004682',
    producto: 'CULQIFULL',
    oferta: 49,
    nbr_comercial: 'CAFÉ DEL PARQUE',
    saleDate: '2024-09-10T10:00:00Z', 
    gpv_m0: 390.00, // Sept
    trx_m0: 2,
    gpv_m1: 0.0, // Oct
    trx_m1: 0.0,
    gpv_m2: 0.0, // Nov
    trx_m2: 0.0,
    gpv_m3: 0.0, // Dec
    trx_m3: 0.0,
    assignedTo: 'Pedro Pascal (Ejec.)',
    assignmentStatus: 'Accepted',
    mesa: 'Arequipa',
  },
  // Device sold in June (M3) - eligible for M2 commission in Sept.
  {
    id_merchant: '214357',
    num_serie: 'P3C3240301004683',
    producto: 'CULQIMINI',
    oferta: 29,
    nbr_comercial: 'ZAPATERÍA EL PASO',
    saleDate: '2024-06-18T10:00:00Z',
    gpv_m0: 800.00, // June
    trx_m0: 25,
    gpv_m1: 750.00, // July
    trx_m1: 22,
    gpv_m2: 900.00, // Aug
    trx_m2: 30,
    gpv_m3: 1100.00, // Sept
    trx_m3: 35,
    assignedTo: 'Sofia Vergara (Ejec.)', 
    assignmentStatus: 'Accepted',
    mesa: 'Chiclayo',
  },
  {
    id_merchant: '214358',
    num_serie: 'P3C3240301004684',
    producto: 'CULQIMINI',
    oferta: 29,
    nbr_comercial: 'LIBRERIA EL SABER',
    saleDate: '2024-05-12T10:00:00Z',
    gpv_m0: 0,
    trx_m0: 0,
    gpv_m1: 0,
    trx_m1: 0,
    gpv_m2: 0,
    trx_m2: 0,
    gpv_m3: 0,
    trx_m3: 0,
    assignmentStatus: 'Unassigned',
    mesa: 'Lima',
  },
  {
    id_merchant: '214359',
    num_serie: 'P3C3240301004685',
    producto: 'CULQIFULL',
    oferta: 49,
    nbr_comercial: 'ABARROTES DON MANUEL',
    saleDate: '2024-04-01T10:00:00Z',
    gpv_m0: 0,
    trx_m0: 0,
    gpv_m1: 0,
    trx_m1: 0,
    gpv_m2: 0,
    trx_m2: 0,
    gpv_m3: 0,
    trx_m3: 0,
    assignmentStatus: 'Unassigned',
    mesa: 'Lima',
  }
];

export const allPosDevices: PosDevice[] = posDevices;

export const leads: Lead[] = [
    {
        id: '1',
        businessName: 'Supermercado El Sol',
        address: 'Av. Principal 123',
        contactPerson: 'Carlos Ruiz',
        status: 'Visitado',
        date: new Date().toISOString(),
    },
    {
        id: '2',
        businessName: 'Librería El Saber',
        address: 'Calle Falsa 456',
        contactPerson: 'Ana Gomez',
        status: 'Contactado',
        date: new Date().toISOString(),
    },
    {
        id: '3',
        businessName: 'Restaurante La Casona',
        address: 'Jr. de la Unión 789',
        contactPerson: 'Maria Rodriguez',
        status: 'Nuevo',
        date: new Date().toISOString(),
    }
]

// Mock attendance data for HR view
export const teamAttendance: { [key: string]: { date: Date, name: string }[] } = {
    '2024-09-02': [{ date: new Date('2024-09-02T09:05:00'), name: 'Ana García (Ejec.)' }],
    '2024-09-03': [{ date: new Date('2024-09-03T09:01:00'), name: 'Ana García (Ejec.)' }, { date: new Date('2024-09-03T09:12:00'), name: 'Carlos Ray (Ejec.)' }],
    '2024-09-04': [
        { date: new Date('2024-09-04T08:58:00'), name: 'Ana García (Ejec.)' },
        { date: new Date('2024-09-04T09:15:00'), name: 'Carlos Ray (Ejec.)' }
    ],
    '2024-09-05': [
        { date: new Date('2024-09-05T09:03:00'), name: 'Ana García (Ejec.)' },
        { date: new Date('2024-09-05T08:55:00'), name: 'Carlos Ray (Ejec.)' },
        { date: new Date('2024-09-05T09:00:00'), name: 'Sofia Vergara (Ejec.)' }
    ],
     '2024-09-06': [
        { date: new Date('2024-09-06T09:10:00'), name: 'Carlos Ray (Ejec.)' },
        { date: new Date('2024-09-06T09:05:00'), name: 'Sofia Vergara (Ejec.)' },
    ],
     '2024-09-09': [
        { date: new Date('2024-09-09T08:45:00'), name: 'Ana García (Ejec.)' },
        { date: new Date('2024-09-09T09:00:00'), name: 'Carlos Ray (Ejec.)' },
        { date: new Date('2024-09-09T09:02:00'), name: 'Sofia Vergara (Ejec.)' },
    ],
     '2024-09-10': [
        { date: new Date('2024-09-10T09:05:00'), name: 'Ana García (Ejec.)' },
        { date: new Date('2024-09-10T08:59:00'), name: 'Carlos Ray (Ejec.)' },
    ],
    '2024-09-11': [
        { date: new Date('2024-09-11T09:03:00'), name: 'Ana García (Ejec.)' },
        { date: new Date('2024-09-11T09:00:00'), name: 'Sofia Vergara (Ejec.)' },
    ],
    '2024-09-12': [
        { date: new Date('2024-09-12T08:50:00'), name: 'Carlos Ray (Ejec.)' },
        { date: new Date('2024-09-12T08:55:00'), name: 'Ana García (Ejec.)' },
        { date: new Date('2024-09-12T09:10:00'), name: 'Sofia Vergara (Ejec.)' },
    ]
};
