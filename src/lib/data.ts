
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
  deaxCode: 'DEAX_ADMIN',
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
    { id: 'MESA 1', name: 'MESA 1', status: 'active' },
    { id: 'MESA 2', name: 'MESA 2', status: 'active' },
    { id: 'MESA 3', name: 'MESA 3', status: 'active' },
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
      avatarUrl: 'https://picsum.photos/seed/10/100/100', role: 'Coordinator', mesa: 'MESA 1', 
      team: ['usr_4'], // Manages supervisor Maria Rodriguez by ID
      deaxCode: 'DEAX_COORD_1',
      status: 'active',
      dni: '87654321', phone: '912345678', address: 'Av. Arequipa 456, Miraflores, Lima', startDate: '2022-03-01T00:00:00Z'
    },
    // SUPERVISOR LIMA (managed by Claudia Jimenez)
    { 
      id: 'usr_4', name: 'Maria Rodriguez (Sup.)', email: 'supervisor.lima@example.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/4/100/100', role: 'Supervisor', mesa: 'MESA 1', 
      supervisorId: 'usr_coord_1',
      deaxCode: 'DEAX_SUP_LIMA_1',
      status: 'active',
      dni: '11223344', phone: '998877665', address: 'Calle Las Begonias 789, San Isidro, Lima', startDate: '2022-05-10T00:00:00Z'
    },
    // SUPERVISOR AREQUIPA
    { 
      id: 'usr_sup_2', name: 'Andrés Iniesta (Sup.)', email: 'supervisor.arequipa@example.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/7/100/100', role: 'Supervisor', mesa: 'Arequipa', 
      deaxCode: 'DEAX_SUP_AQP_1',
      status: 'active',
      dni: '44556677', phone: '944556677', address: 'Calle Mercaderes 303, Arequipa', startDate: '2022-08-01T00:00:00Z'
    },
    // --- EXECUTIVES FROM CSV ---
    { 
      id: 'usr_evang', name: 'EVANG', email: 'evang@example.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/8/100/100', role: 'Executive', mesa: 'MESA 2', status: 'active',
      deaxCode: 'DEAX16597144', 
      supervisorId: 'usr_4',
      dni: '77889900', phone: '911223344', address: 'Calle Balta 606, Chiclayo', startDate: '2023-05-01T00:00:00Z'
    },
     { 
      id: 'usr_cesar_h', name: 'CESAR HUAPAYA', email: 'cesar.huapaya@example.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/11/100/100', role: 'Executive', mesa: 'MESA 1', status: 'active',
      supervisorId: 'usr_4',
      deaxCode: 'DEAX47883287',
      dni: '10203040', phone: '987654321', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    { 
      id: 'usr_vanesa_t', name: 'VANESA TARRILLO', email: 'vanesa.tarrillo@example.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/12/100/100', role: 'Executive', mesa: 'MESA 1', status: 'active',
      supervisorId: 'usr_4',
      deaxCode: 'DEAX47883287', // Shared DEAX code
      dni: '20304050', phone: '987654322', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    { 
      id: 'usr_eveling_q', name: 'EVELING QUISPE', email: 'eveling.quispe@example.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/13/100/100', role: 'Executive', mesa: 'MESA 1', status: 'active',
      supervisorId: 'usr_4',
      deaxCode: 'DEAX26622137',
      dni: '30405060', phone: '987654323', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    { 
      id: 'usr_juan_l', name: 'JUAN JHONATHAN LINDO TORRES', email: 'juan.lindo@example.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/14/100/100', role: 'Executive', mesa: 'MESA 1', status: 'active',
      supervisorId: 'usr_4',
      deaxCode: 'DEAX46369175',
      dni: '40506070', phone: '987654324', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    { 
      id: 'usr_carlos_g', name: 'CESAR GARAY', email: 'cesar.garay@example.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/3/100/100', role: 'Executive', mesa: 'MESA 1', status: 'inactive',
      supervisorId: 'usr_4',
      deaxCode: 'DEAX40189325', 
      dni: '33445566', phone: '955667788', address: 'Av. Angamos 202, Surquillo, Lima', startDate: '2023-02-15T00:00:00Z'
    },
    { 
      id: 'usr_carlos_b', name: 'Carlos Bendezu', email: 'carlos.bendezu@example.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/5/100/100', role: 'Executive', mesa: 'MESA 3', status: 'active',
      supervisorId: 'usr_sup_2',
      deaxCode: 'DEAX77334195',
      dni: '55667788', phone: '933445566', address: 'Urb. Yanahuara 404, Arequipa', startDate: '2023-03-10T00:00:00Z'
    },
    { 
      id: 'usr_cesar_antonio', name: 'CESAR ANTONIO HUAPAYA', email: 'cesar.antonio.huapaya@example.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/15/100/100', role: 'Executive', mesa: 'MESA 1', status: 'active',
      supervisorId: 'usr_4',
      deaxCode: 'DEAX40189325', // Shared with CESAR GARAY
      dni: '60708090', phone: '987654325', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_jean_pierre', name: 'Jean Pierre Raúl Guzman', email: 'jean.pierre@example.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/16/100/100', role: 'Executive', mesa: 'MESA 2', status: 'active',
      supervisorId: 'usr_sup_2',
      deaxCode: 'DEAX99998888',
      dni: '70809000', phone: '987654326', address: 'Chiclayo, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    { 
      id: 'usr_deax40368414', name: 'Vendedor PET SHOP', email: 'petshop.seller@example.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/17/100/100', role: 'Executive', mesa: 'MESA 2', status: 'active',
      deaxCode: 'DEAX40368414', 
      supervisorId: 'usr_4',
      dni: '80900010', phone: '987654327', address: 'Chiclayo, Peru', startDate: '2023-01-01T00:00:00Z'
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

// Data sourced directly from the user-provided CSV example
export const posDevices: PosDevice[] = [
    {
      id_merchant: "200000000149152", num_serie: "P3C3240701014832", producto: "CULQIFULL", oferta: 79.00, nbr_comercial: "CAMPOS CHICKEN OLMOS",
      saleDate: "2025-06-01T10:00:00Z", gpv_m0: 7461.00, trx_m0: 158.00, gpv_m1: 0.00, trx_m1: 0.00, gpv_m2: 898.50, trx_m2: 16.00, gpv_m3: 1273.50, trx_m3: 33.00,
      cod_vendedor: "DEAX16597144", assignedTo: "EVANG", mesa: "MESA 2", assignmentStatus: 'Accepted'
    },
    {
      id_merchant: "200000000149150", num_serie: "P3C3240701014828", producto: "CULQIFULL", oferta: 79.00, nbr_comercial: "CAMPOS CHICKEN EL DORADO",
      saleDate: "2025-06-01T10:00:00Z", gpv_m0: 30260.80, trx_m0: 337.00, gpv_m1: 142.00, trx_m1: 2.00, gpv_m2: 0.00, trx_m2: 0.00, gpv_m3: 0.00, trx_m3: 0.00,
      cod_vendedor: "DEAX16597144", assignedTo: "EVANG", mesa: "MESA 2", assignmentStatus: 'Accepted'
    },
    {
      id_merchant: "200000000149150", num_serie: "P3C3240701014823", producto: "CULQIFULL", oferta: 79.00, nbr_comercial: "CAMPOS CHICKEN EL DORADO",
      saleDate: "2025-06-01T10:00:00Z", gpv_m0: 21922.00, trx_m0: 246.00, gpv_m1: 0.00, trx_m1: 0.00, gpv_m2: 0.00, trx_m2: 0.00, gpv_m3: 0.00, trx_m3: 0.00,
      cod_vendedor: "DEAX16597144", assignedTo: "EVANG", mesa: "MESA 2", assignmentStatus: 'Accepted'
    },
    {
      id_merchant: "200000000149151", num_serie: "P3C3240701017326", producto: "CULQIFULL", oferta: 79.00, nbr_comercial: "CAMPOS CHICKEN REAL PLAZA",
      saleDate: "2025-06-01T10:00:00Z", gpv_m0: 9970.00, trx_m0: 217.00, gpv_m1: 0.00, trx_m1: 0.00, gpv_m2: 2133.90, trx_m2: 47.00, gpv_m3: 11832.70, trx_m3: 247.00,
      cod_vendedor: "DEAX16597144", assignedTo: "EVANG", mesa: "MESA 2", assignmentStatus: 'Accepted'
    },
    {
      id_merchant: "200000000149151", num_serie: "P3C3240701017325", producto: "CULQIFULL", oferta: 79.00, nbr_comercial: "CAMPOS CHICKEN REAL PLAZA",
      saleDate: "2025-06-01T10:00:00Z", gpv_m0: 9710.40, trx_m0: 197.00, gpv_m1: 3756.30, trx_m1: 70.00, gpv_m2: 2566.70, trx_m2: 54.00, gpv_m3: 10622.00, trx_m3: 226.00,
      cod_vendedor: "DEAX16597144", assignedTo: "EVANG", mesa: "MESA 2", assignmentStatus: 'Accepted'
    },
    {
      id_merchant: "200000000149152", num_serie: "P3C3240701014831", producto: "CULQIFULL", oferta: 79.00, nbr_comercial: "CAMPOS CHICKEN OLMOS",
      saleDate: "2025-06-01T10:00:00Z", gpv_m0: 11013.50, trx_m0: 258.00, gpv_m1: 0.00, trx_m1: 0.00, gpv_m2: 585.00, trx_m2: 18.00, gpv_m3: 675.00, trx_m3: 19.00,
      cod_vendedor: "DEAX16597144", assignedTo: "EVANG", mesa: "MESA 2", assignmentStatus: 'Accepted'
    },
    {
      id_merchant: "200000000149151", num_serie: "P3C3240701017725", producto: "CULQIFULL", oferta: 79.00, nbr_comercial: "CAMPOS CHICKEN REAL PLAZA",
      saleDate: "2025-06-01T10:00:00Z", gpv_m0: 11786.50, trx_m0: 244.00, gpv_m1: 6229.00, trx_m1: 112.00, gpv_m2: 3383.70, trx_m2: 68.00, gpv_m3: 13894.90, trx_m3: 294.00,
      cod_vendedor: "DEAX16597144", assignedTo: "EVANG", mesa: "MESA 2", assignmentStatus: 'Accepted'
    },
    {
      id_merchant: "200000000160293", num_serie: "P3C3240701018318", producto: "CULQIFULL", oferta: 89.00, nbr_comercial: "Turismo palomino",
      saleDate: "2025-07-01T10:00:00Z", gpv_m0: 591.00, trx_m0: 9.00, gpv_m1: 3370.00, trx_m1: 24.00, gpv_m2: 4306.50, trx_m2: 5.00, gpv_m3: 0.00, trx_m3: 0.00,
      cod_vendedor: "DEAX47883287", assignedTo: "CESAR HUAPAYA", mesa: "MESA 1", assignmentStatus: 'Accepted'
    },
    {
      id_merchant: "200000000160293", num_serie: "P3C3240701018301", producto: "CULQIFULL", oferta: 89.00, nbr_comercial: "Turismo palomino",
      saleDate: "2025-07-01T10:00:00Z", gpv_m0: 2900.00, trx_m0: 23.00, gpv_m1: 3437.00, trx_m1: 31.00, gpv_m2: 3520.00, trx_m2: 29.00, gpv_m3: 0.00, trx_m3: 0.00,
      cod_vendedor: "DEAX47883287", assignedTo: "VANESA TARRILLO", mesa: "MESA 1", assignmentStatus: 'Accepted'
    },
    {
      id_merchant: "200000000160270", num_serie: "P3C3240701002998", producto: "CULQIFULL", oferta: 129.00, nbr_comercial: "Decoraciones Keromi",
      saleDate: "2025-07-01T10:00:00Z", gpv_m0: 845.00, trx_m0: 6.00, gpv_m1: 1711.00, trx_m1: 6.00, gpv_m2: 477.00, trx_m2: 3.00, gpv_m3: 0.00, trx_m3: 0.00,
      cod_vendedor: "DEAX26622137", assignedTo: "EVELING QUISPE", mesa: "MESA 1", assignmentStatus: 'Accepted'
    },
    {
      id_merchant: "200000000160293", num_serie: "P3C3240701018315", producto: "CULQIFULL", oferta: 89.00, nbr_comercial: "Turismo palomino",
      saleDate: "2025-07-01T10:00:00Z", gpv_m0: 4800.00, trx_m0: 35.00, gpv_m1: 5880.00, trx_m1: 42.00, gpv_m2: 5570.00, trx_m2: 14.00, gpv_m3: 0.00, trx_m3: 0.00,
      cod_vendedor: "DEAX47883287", assignedTo: "VANESA TARRILLO", mesa: "MESA 1", assignmentStatus: 'Accepted'
    },
    {
      id_merchant: "200000000160293", num_serie: "P3C3240701018319", producto: "CULQIFULL", oferta: 89.00, nbr_comercial: "Turismo palomino",
      saleDate: "2025-07-01T10:00:00Z", gpv_m0: 2018.00, trx_m0: 16.00, gpv_m1: 1212.00, trx_m1: 8.00, gpv_m2: 522.00, trx_m2: 8.00, gpv_m3: 0.00, trx_m3: 0.00,
      cod_vendedor: "DEAX47883287", assignedTo: "VANESA TARRILLO", mesa: "MESA 1", assignmentStatus: 'Accepted'
    },
    {
      id_merchant: "200000000160293", num_serie: "P3C3240701017706", producto: "CULQIFULL", oferta: 89.00, nbr_comercial: "Turismo palomino",
      saleDate: "2025-07-01T10:00:00Z", gpv_m0: 940.00, trx_m0: 8.00, gpv_m1: 900.00, trx_m1: 6.00, gpv_m2: 480.00, trx_m2: 3.00, gpv_m3: 0.00, trx_m3: 0.00,
      cod_vendedor: "DEAX47883287", assignedTo: "VANESA TARRILLO", mesa: "MESA 1", assignmentStatus: 'Accepted'
    },
    {
      id_merchant: "200000000160293", num_serie: "P3C3240701018305", producto: "CULQIFULL", oferta: 89.00, nbr_comercial: "Turismo palomino",
      saleDate: "2025-07-01T10:00:00Z", gpv_m0: 850.00, trx_m0: 6.00, gpv_m1: 2935.00, trx_m1: 20.00, gpv_m2: 3675.50, trx_m2: 1.00, gpv_m3: 0.00, trx_m3: 0.00,
      cod_vendedor: "DEAX47883287", assignedTo: "VANESA TARRILLO", mesa: "MESA 1", assignmentStatus: 'Accepted'
    },
    {
      id_merchant: "200000000160335", num_serie: "P3C3240701015243", producto: "CULQIFULL", oferta: 129.00, nbr_comercial: "Inversiones Adalcarmona E.I.R.L.",
      saleDate: "2025-07-01T10:00:00Z", gpv_m0: 1001.00, trx_m0: 5.00, gpv_m1: 0.00, trx_m1: 0.00, gpv_m2: 0.00, trx_m2: 0.00, gpv_m3: 0.00, trx_m3: 0.00,
      cod_vendedor: "DEAX16597144", assignedTo: "EVANG", mesa: "MESA 2", assignmentStatus: 'Accepted'
    },
    {
      id_merchant: "200000000160291", num_serie: "P3C3240701008790", producto: "CULQIFULL", oferta: 99.00, nbr_comercial: "Lunatic Training",
      saleDate: "2025-07-01T10:00:00Z", gpv_m0: 1088.00, trx_m0: 5.00, gpv_m1: 3022.50, trx_m1: 10.00, gpv_m2: 1031.45, trx_m2: 7.00, gpv_m3: 0.00, trx_m3: 0.00,
      cod_vendedor: "DEAX40189325", assignedTo: "CESAR GARAY", mesa: "MESA 1", assignmentStatus: 'Accepted'
    },
    {
      id_merchant: "200000000166688", num_serie: "P3C3240701001486", producto: "CULQIFULL", oferta: 139.00, nbr_comercial: "PET SHOP EMPATADOS",
      saleDate: "2025-08-01T10:00:00Z", gpv_m0: 1300.00, trx_m0: 10.00, gpv_m1: 186.30, trx_m1: 4.00, gpv_m2: 0.00, trx_m2: 0.00, gpv_m3: 0.00, trx_m3: 0.00,
      cod_vendedor: "DEAX40368414", assignedTo: "Vendedor PET SHOP", mesa: "MESA 2", assignmentStatus: 'Accepted'
    },
    {
      id_merchant: "200000000166636", num_serie: "P3C3240701005652", producto: "CULQIFULL", oferta: 149.00, nbr_comercial: "MYN ATELIER",
      saleDate: "2025-08-01T10:00:00Z", gpv_m0: 3160.00, trx_m0: 5.00, gpv_m1: 620.00, trx_m1: 2.00, gpv_m2: 0.00, trx_m2: 0.00, gpv_m3: 0.00, trx_m3: 0.00,
      cod_vendedor: "DEAX40189325", assignedTo: "CESAR GARAY", mesa: "MESA 1", assignmentStatus: 'Accepted'
    },
    {
      id_merchant: "200000000166619", num_serie: "P3C3240701005278", producto: "CULQIFULL", oferta: 149.00, nbr_comercial: "OPTICA LUIS",
      saleDate: "2025-08-01T10:00:00Z", gpv_m0: 1500.00, trx_m0: 10.00, gpv_m1: 500.00, trx_m1: 2.00, gpv_m2: 0.00, trx_m2: 0.00, gpv_m3: 0.00, trx_m3: 0.00,
      cod_vendedor: "DEAX40189325", assignedTo: "CESAR ANTONIO HUAPAYA", mesa: "MESA 1", assignmentStatus: 'Accepted'
    },
    {
      id_merchant: "200000000173319", num_serie: "P3C3240701003296", producto: "CULQIFULL", oferta: 139.00, nbr_comercial: "IMPERIO D Y E",
      saleDate: "2025-09-01T10:00:00Z", gpv_m0: 1926.11, trx_m0: 28.00, gpv_m1: 0.00, trx_m1: 0.00, gpv_m2: 0.00, trx_m2: 0.00, gpv_m3: 0.00, trx_m3: 0.00,
      cod_vendedor: "DEAX77334195", assignedTo: "Carlos Bendezu", mesa: "MESA 3", assignmentStatus: 'Accepted'
    },
    {
      id_merchant: "200000000173370", num_serie: "P3C3240701008171", producto: "CULQIFULL", oferta: 79.00, nbr_comercial: "BODEGA ALESSANDRA",
      saleDate: "2025-09-01T10:00:00Z", gpv_m0: 8056.70, trx_m0: 839.00, gpv_m1: 0.00, trx_m1: 0.00, gpv_m2: 0.00, trx_m2: 0.00, gpv_m3: 0.00, trx_m3: 0.00,
      cod_vendedor: "DEAX46369175", assignedTo: "JUAN JHONATHAN LINDO TORRES", mesa: "MESA 1", assignmentStatus: 'Accepted'
    },
    {
      id_merchant: "200000000173370", num_serie: "P3C3240701008148", producto: "CULQIFULL", oferta: 79.00, nbr_comercial: "BODEGA ALESSANDRA",
      saleDate: "2025-09-01T10:00:00Z", gpv_m0: 26550.51, trx_m0: 1630.00, gpv_m1: 0.00, trx_m1: 0.00, gpv_m2: 0.00, trx_m2: 0.00, gpv_m3: 0.00, trx_m3: 0.00,
      cod_vendedor: "DEAX46369175", assignedTo: "JUAN JHONATHAN LINDO TORRES", mesa: "MESA 1", assignmentStatus: 'Accepted'
    },
    {
      id_merchant: "200000000173447", num_serie: "P3C3240701003307", producto: "CULQIFULL", oferta: 139.00, nbr_comercial: "PRIVILEGE",
      saleDate: "2025-09-01T10:00:00Z", gpv_m0: 2884.00, trx_m0: 50.00, gpv_m1: 0.00, trx_m1: 0.00, gpv_m2: 0.00, trx_m2: 0.00, gpv_m3: 0.00, trx_m3: 0.00,
      cod_vendedor: "DEAX77334195", assignedTo: "Carlos Bendezu", mesa: "MESA 3", assignmentStatus: 'Accepted'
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

    