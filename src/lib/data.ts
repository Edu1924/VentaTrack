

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
    { 
      id: 'usr_hr', name: 'Laura Martinez (RRHH)', email: 'hr@example.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/hr/100/100', role: 'HR', mesa: 'Lima', status: 'active',
      deaxCode: 'DEAX_HR',
      dni: '66778899', phone: '922334455', address: 'Av. La Marina 505, San Miguel, Lima', startDate: '2021-11-01T00:00:00Z'
    },
    { 
      id: 'usr_coord_1', name: 'Claudia Jimenez (Coord.)', email: 'coordinator@example.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/coordinator/100/100', role: 'Coordinator', mesa: 'MESA 1', 
      team: ['usr_deax_222222222'],
      deaxCode: 'DEAX_COORD_1',
      status: 'active',
      dni: '87654321', phone: '912345678', address: 'Av. Arequipa 456, Miraflores, Lima', startDate: '2022-03-01T00:00:00Z',
      supervisorId: 'usr_admin',
    },
    {
      id: 'usr_deax_222222222', name: 'JORGE ALBERTO CHUNG SOTELO', email: 'jorge.chung@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/deax222222222/100/100', role: 'Supervisor', mesa: 'MESA 1', status: 'active', deaxCode: 'DEAX222222222', supervisorId: 'usr_coord_1',
      dni: '22222222', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_26622137', name: 'DAILYM PRATO MALDONADO', email: 'dailym.maldonado@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX26622137/100/100', role: 'Executive', mesa: 'MESA 1', status: 'active', deaxCode: 'DEAX26622137', supervisorId: 'usr_deax_222222222',
      dni: '26622137', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_46369175', name: 'JUAN JHONATHAN LINDO TORRES', email: 'juan.torres@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX46369175/100/100', role: 'Executive', mesa: 'MESA 1', status: 'active', deaxCode: 'DEAX46369175', supervisorId: 'usr_deax_222222222',
      dni: '46369175', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_40189325', name: 'DANIEL LEANDRO RAMÍREZ MONTOYA', email: 'daniel.ramirez@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX40189325/100/100', role: 'Executive', mesa: 'MESA 1', status: 'active', deaxCode: 'DEAX40189325', supervisorId: 'usr_deax_222222222',
      dni: '40189325', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_41416082', name: 'FERNANDO ENRIQUE GHERSI FALLAQUE', email: 'fernando.ghersi@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX41416082/100/100', role: 'Executive', mesa: 'MESA 1', status: 'active', deaxCode: 'DEAX41416082', supervisorId: 'usr_deax_222222222',
      dni: '41416082', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_48292995', name: 'JOSEPH EDUARDO OLCESE HERNANDEZ', email: 'joseph.olcese@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX48292995/100/100', role: 'Executive', mesa: 'MESA 1', status: 'active', deaxCode: 'DEAX48292995', supervisorId: 'usr_deax_222222222',
      dni: '48292995', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_25801461', name: 'PABLO ZUÑIGA VALLE', email: 'pablo.zuñiga@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX25801461/100/100', role: 'Executive', mesa: 'MESA 1', status: 'active', deaxCode: 'DEAX25801461', supervisorId: 'usr_deax_222222222',
      dni: '25801461', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_3668178', name: 'JULLY YESSICA GALLARDO PINEDO', email: 'jully.gallardo@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX3668178/100/100', role: 'Executive', mesa: 'MESA 1', status: 'active', deaxCode: 'DEAX3668178', supervisorId: 'usr_deax_222222222',
      dni: '03668178', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_46198354', name: 'WENDY NATALY PORRAS BAZALAREZ', email: 'wendy.porras@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX46198354/100/100', role: 'Executive', mesa: 'MESA 1', status: 'active', deaxCode: 'DEAX46198354', supervisorId: 'usr_deax_222222222',
      dni: '46198354', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_6891975', name: 'ELIZABETH LYNCH PIERRES', email: 'elizabeth.lynch@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX6891975/100/100', role: 'Executive', mesa: 'MESA 1', status: 'active', deaxCode: 'DEAX6891975', supervisorId: 'usr_deax_222222222',
      dni: '06891975', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_16597144', name: 'MARCO ANTONIO GALVEZ AGURTO', email: 'marco.galvez@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX16597144/100/100', role: 'Executive', mesa: 'MESA 2', status: 'active', deaxCode: 'DEAX16597144', supervisorId: 'usr_deax_222222222',
      dni: '16597144', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_40368414', name: 'JEAN PIERRE RAÚL GUILLÉN CANDÍA', email: 'pierre.guillen@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX40368414/100/100', role: 'Executive', mesa: 'MESA 2', status: 'active', deaxCode: 'DEAX40368414', supervisorId: 'usr_deax_222222222',
      dni: '40368414', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_47727930', name: 'RENZO ALEXANDER MONTERO GARCIA', email: 'renzo.montero@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX47727930/100/100', role: 'Executive', mesa: 'MESA 2', status: 'active', deaxCode: 'DEAX47727930', supervisorId: 'usr_deax_222222222',
      dni: '47727930', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_7342966', name: 'LUIS EDUARDO CAMPOS GUTIÉRREZ', email: 'luis.campos@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX7342966/100/100', role: 'Executive', mesa: 'MESA 2', status: 'active', deaxCode: 'DEAX7342966', supervisorId: 'usr_deax_222222222',
      dni: '07342966', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_75601105', name: 'ARMANDO JORGE LUIS CHUNGA RAMOS', email: 'armando.chunga@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX75601105/100/100', role: 'Executive', mesa: 'MESA 2', status: 'active', deaxCode: 'DEAX75601105', supervisorId: 'usr_deax_222222222',
      dni: '75601105', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_46296028', name: 'SARA ELIZABETH VERA YGNACIO', email: 'sara.vela@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX46296028/100/100', role: 'Executive', mesa: 'MESA 2', status: 'active', deaxCode: 'DEAX46296028', supervisorId: 'usr_deax_222222222',
      dni: '46296028', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_47709013', name: 'JOSE JHONATAN FERNÁNDEZ FLORES', email: 'jose.fernandez@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX47709013/100/100', role: 'Executive', mesa: 'MESA 2', status: 'active', deaxCode: 'DEAX47709013', supervisorId: 'usr_deax_222222222',
      dni: '47709013', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_7253663', name: 'ALONSO PERCY BALLON DE SOUZA', email: 'alonso.ballon@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX7253663/100/100', role: 'Executive', mesa: 'MESA 2', status: 'active', deaxCode: 'DEAX7253663', supervisorId: 'usr_deax_222222222',
      dni: '07253663', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_74870662', name: 'EDUARDO ALONSO MARTINEZ SOTELO', email: 'eduardo.martinez@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX74870662/100/100', role: 'Executive', mesa: 'MESA 2', status: 'active', deaxCode: 'DEAX74870662', supervisorId: 'usr_deax_222222222',
      dni: '74870662', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_41907953', name: 'MARLENI ELIZABETH VILLANUEVA ALFARO', email: 'marleni.alfaro@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX41907953/100/100', role: 'Executive', mesa: 'MESA 3', status: 'active', deaxCode: 'DEAX41907953', supervisorId: 'usr_deax_222222222',
      dni: '41907953', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_74985466', name: 'NAOMI NICOLE ZAPATA TELLO', email: 'naomizapata@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX74985466/100/100', role: 'Executive', mesa: 'MESA 3', status: 'active', deaxCode: 'DEAX74985466', supervisorId: 'usr_deax_222222222',
      dni: '74985466', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_77334195', name: 'JOSE ALEJANDRO PELAEZ CHECA', email: 'alejandro.pelaez@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX77334195/100/100', role: 'Executive', mesa: 'MESA 3', status: 'active', deaxCode: 'DEAX77334195', supervisorId: 'usr_deax_222222222',
      dni: '77334195', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_75542819', name: 'SMITH CERNA BORJA', email: 'smith.cerna@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX75542819/100/100', role: 'Executive', mesa: 'MESA 3', status: 'active', deaxCode: 'DEAX75542819', supervisorId: 'usr_deax_222222222',
      dni: '75542819', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_70852969', name: 'ALEXIS VLADIMIR VÁSQUEZ VÁSQUEZ', email: 'vadimir.vásquez@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX70852969/100/100', role: 'Executive', mesa: 'MESA 3', status: 'active', deaxCode: 'DEAX70852969', supervisorId: 'usr_deax_222222222',
      dni: '70852969', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_71593437', name: 'JANIER CARLOMAN PAZ SUPO', email: 'janier.carloman@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX71593437/100/100', role: 'Executive', mesa: 'MESA 3', status: 'active', deaxCode: 'DEAX71593437', supervisorId: 'usr_deax_222222222',
      dni: '71593437', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_47883287', name: 'JESÚS EDUARDO SALAZAR NEYRA', email: 'eduardo.salazar@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX47883287/100/100', role: 'Executive', mesa: 'MESA 3', status: 'active', deaxCode: 'DEAX47883287', supervisorId: 'usr_deax_222222222',
      dni: '47883287', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_99999999', name: 'GELVI JOSUÉ MENDOZA VELA', email: 'gelvin.mendoza@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX99999999/100/100', role: 'Executive', mesa: 'MESA 3', status: 'active', deaxCode: 'DEAX99999999', supervisorId: 'usr_deax_222222222',
      dni: '99999999', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_99999998', name: 'JULIO ELISBAN BARCO MITA', email: 'julio.barco@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX99999998/100/100', role: 'Executive', mesa: 'MESA 3', status: 'active', deaxCode: 'DEAX99999998', supervisorId: 'usr_deax_222222222',
      dni: '99999998', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_41763155', name: 'WENDY HEREDIA ALEMAN', email: 'wendy.heredia@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX41763155/100/100', role: 'Executive', mesa: 'MESA 3', status: 'active', deaxCode: 'DEAX41763155', supervisorId: 'usr_deax_222222222',
      dni: '41763155', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_100000000', name: 'ANGELA PASTORA MACEDO CHIRINOS', email: 'angela.macedo@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX100000000/100/100', role: 'Executive', mesa: 'MESA 3', status: 'active', deaxCode: 'DEAX100000000', supervisorId: 'usr_deax_222222222',
      dni: '10000000', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_100000001', name: 'CARLOS ENRIQUE BENDEZU ADRIAN', email: 'carlos.bendezu@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX100000001/100/100', role: 'Executive', mesa: 'MESA 3', status: 'active', deaxCode: 'DEAX100000001', supervisorId: 'usr_deax_222222222',
      dni: '10000001', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_100000002', name: 'ROSA NELLY DAZA BARRERA', email: 'rosa.daza@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX100000002/100/100', role: 'Executive', mesa: 'MESA 3', status: 'active', deaxCode: 'DEAX100000002', supervisorId: 'usr_deax_222222222',
      dni: '10000002', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_100000003', name: 'CRISTIAN PEDRO RAMOS VALDIVIA', email: 'cristian.ramos@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX100000003/100/100', role: 'Executive', mesa: 'MESA 3', status: 'active', deaxCode: 'DEAX100000003', supervisorId: 'usr_deax_222222222',
      dni: '10000003', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_100000004', name: 'CESAR AUGUSTO GARAY ASORZA', email: 'cesar.garay@evang.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX100000004/100/100', role: 'Executive', mesa: 'MESA 1', status: 'active', deaxCode: 'DEAX100000004', supervisorId: 'usr_deax_222222222',
      dni: '10000004', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_100000005', name: 'EVELYN ALEJANDRINA QUISPE PEÑA', email: 'evelyn.quispe@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX100000005/100/100', role: 'Executive', mesa: 'MESA 1', status: 'active', deaxCode: 'DEAX100000005', supervisorId: 'usr_deax_222222222',
      dni: '10000005', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_100000006', name: 'GASTON GUILLERMO DAVILA VENTURO', email: 'gaston.davila@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX100000006/100/100', role: 'Executive', mesa: 'MESA 1', status: 'active', deaxCode: 'DEAX100000006', supervisorId: 'usr_deax_222222222',
      dni: '10000006', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    },
    {
      id: 'usr_deax_100000007', name: 'OSWALDO JAIME ZEVALLOS RODRÍGUEZ', email: 'oswaldo.zevallos@evangcorp.com', password: 'password123',
      avatarUrl: 'https://picsum.photos/seed/DEAX100000007/100/100', role: 'Executive', mesa: 'MESA 1', status: 'active', deaxCode: 'DEAX100000007', supervisorId: 'usr_deax_222222222',
      dni: '10000007', phone: '999999999', address: 'Lima, Peru', startDate: '2023-01-01T00:00:00Z'
    }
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
export const allPosDevices: PosDevice[] = [
    {
      "id_merchant": "200000000149152", "num_serie": "P3C3240701014832", "producto": "CULQIFULL", "oferta": 79, "nbr_comercial": "CAMPOS CHICKEN OLMOS",
      "saleDate": "2025-06-01T10:00:00Z", "gpv_m0": 7461, "trx_m0": 158, "gpv_m1": 0, "trx_m1": 0, "gpv_m2": 898.5, "trx_m2": 16, "gpv_m3": 1273.5, "trx_m3": 33,
      "cod_vendedor": "DEAX16597144", "assignedTo": "MARCO ANTONIO GALVEZ AGURTO", "mesa": "MESA 2", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_16597144"
    },
    {
      "id_merchant": "200000000149150", "num_serie": "P3C3240701014828", "producto": "CULQIFULL", "oferta": 79, "nbr_comercial": "CAMPOS CHICKEN EL DORADO",
      "saleDate": "2025-06-01T10:00:00Z", "gpv_m0": 30260.8, "trx_m0": 337, "gpv_m1": 142, "trx_m1": 2, "gpv_m2": 0, "trx_m2": 0, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX16597144", "assignedTo": "MARCO ANTONIO GALVEZ AGURTO", "mesa": "MESA 2", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_16597144"
    },
    {
      "id_merchant": "200000000149150", "num_serie": "P3C3240701014823", "producto": "CULQIFULL", "oferta": 79, "nbr_comercial": "CAMPOS CHICKEN EL DORADO",
      "saleDate": "2025-06-01T10:00:00Z", "gpv_m0": 21922, "trx_m0": 246, "gpv_m1": 0, "trx_m1": 0, "gpv_m2": 0, "trx_m2": 0, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX16597144", "assignedTo": "MARCO ANTONIO GALVEZ AGURTO", "mesa": "MESA 2", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_16597144"
    },
    {
      "id_merchant": "200000000149151", "num_serie": "P3C3240701017326", "producto": "CULQIFULL", "oferta": 79, "nbr_comercial": "CAMPOS CHICKEN REAL PLAZA",
      "saleDate": "2025-06-01T10:00:00Z", "gpv_m0": 9970, "trx_m0": 217, "gpv_m1": 0, "trx_m1": 0, "gpv_m2": 2133.9, "trx_m2": 47, "gpv_m3": 11832.7, "trx_m3": 247,
      "cod_vendedor": "DEAX16597144", "assignedTo": "MARCO ANTONIO GALVEZ AGURTO", "mesa": "MESA 2", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_16597144"
    },
    {
      "id_merchant": "200000000149151", "num_serie": "P3C3240701017325", "producto": "CULQIFULL", "oferta": 79, "nbr_comercial": "CAMPOS CHICKEN REAL PLAZA",
      "saleDate": "2025-06-01T10:00:00Z", "gpv_m0": 9710.4, "trx_m0": 197, "gpv_m1": 3756.3, "trx_m1": 70, "gpv_m2": 2566.7, "trx_m2": 54, "gpv_m3": 10622, "trx_m3": 226,
      "cod_vendedor": "DEAX16597144", "assignedTo": "MARCO ANTONIO GALVEZ AGURTO", "mesa": "MESA 2", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_16597144"
    },
    {
      "id_merchant": "200000000149152", "num_serie": "P3C3240701014831", "producto": "CULQIFULL", "oferta": 79, "nbr_comercial": "CAMPOS CHICKEN OLMOS",
      "saleDate": "2025-06-01T10:00:00Z", "gpv_m0": 11013.5, "trx_m0": 258, "gpv_m1": 0, "trx_m1": 0, "gpv_m2": 585, "trx_m2": 18, "gpv_m3": 675, "trx_m3": 19,
      "cod_vendedor": "DEAX16597144", "assignedTo": "MARCO ANTONIO GALVEZ AGURTO", "mesa": "MESA 2", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_16597144"
    },
    {
      "id_merchant": "200000000149151", "num_serie": "P3C3240701017725", "producto": "CULQIFULL", "oferta": 79, "nbr_comercial": "CAMPOS CHICKEN REAL PLAZA",
      "saleDate": "2025-06-01T10:00:00Z", "gpv_m0": 11786.5, "trx_m0": 244, "gpv_m1": 6229, "trx_m1": 112, "gpv_m2": 3383.7, "trx_m2": 68, "gpv_m3": 13894.9, "trx_m3": 294,
      "cod_vendedor": "DEAX16597144", "assignedTo": "MARCO ANTONIO GALVEZ AGURTO", "mesa": "MESA 2", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_16597144"
    },
    {
      "id_merchant": "200000000160293", "num_serie": "P3C3240701018318", "producto": "CULQIFULL", "oferta": 89, "nbr_comercial": "Turismo palomino",
      "saleDate": "2025-07-01T10:00:00Z", "gpv_m0": 591, "trx_m0": 9, "gpv_m1": 3370, "trx_m1": 24, "gpv_m2": 4306.5, "trx_m2": 5, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX47883287", "assignedTo": "JESÚS EDUARDO SALAZAR NEYRA", "mesa": "MESA 3", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_47883287"
    },
    {
      "id_merchant": "200000000160293", "num_serie": "P3C3240701018301", "producto": "CULQIFULL", "oferta": 89, "nbr_comercial": "Turismo palomino",
      "saleDate": "2025-07-01T10:00:00Z", "gpv_m0": 2900, "trx_m0": 23, "gpv_m1": 3437, "trx_m1": 31, "gpv_m2": 3520, "trx_m2": 29, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX47883287", "assignedTo": "JESÚS EDUARDO SALAZAR NEYRA", "mesa": "MESA 3", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_47883287"
    },
    {
      "id_merchant": "200000000160270", "num_serie": "P3C3240701002998", "producto": "CULQIFULL", "oferta": 129, "nbr_comercial": "Decoraciones Keromi",
      "saleDate": "2025-07-01T10:00:00Z", "gpv_m0": 845, "trx_m0": 6, "gpv_m1": 1711, "trx_m1": 6, "gpv_m2": 477, "trx_m2": 3, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX26622137", "assignedTo": "DAILYM PRATO MALDONADO", "mesa": "MESA 1", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_26622137"
    },
    {
      "id_merchant": "200000000160293", "num_serie": "P3C3240701018315", "producto": "CULQIFULL", "oferta": 89, "nbr_comercial": "Turismo palomino",
      "saleDate": "2025-07-01T10:00:00Z", "gpv_m0": 4800, "trx_m0": 35, "gpv_m1": 5880, "trx_m1": 42, "gpv_m2": 5570, "trx_m2": 14, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX47883287", "assignedTo": "JESÚS EDUARDO SALAZAR NEYRA", "mesa": "MESA 3", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_47883287"
    },
    {
      "id_merchant": "200000000160293", "num_serie": "P3C3240701018319", "producto": "CULQIFULL", "oferta": 89, "nbr_comercial": "Turismo palomino",
      "saleDate": "2025-07-01T10:00:00Z", "gpv_m0": 2018, "trx_m0": 16, "gpv_m1": 1212, "trx_m1": 8, "gpv_m2": 522, "trx_m2": 8, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX47883287", "assignedTo": "JESÚS EDUARDO SALAZAR NEYRA", "mesa": "MESA 3", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_47883287"
    },
    {
      "id_merchant": "200000000160293", "num_serie": "P3C3240701017706", "producto": "CULQIFULL", "oferta": 89, "nbr_comercial": "Turismo palomino",
      "saleDate": "2025-07-01T10:00:00Z", "gpv_m0": 940, "trx_m0": 8, "gpv_m1": 900, "trx_m1": 6, "gpv_m2": 480, "trx_m2": 3, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX47883287", "assignedTo": "JESÚS EDUARDO SALAZAR NEYRA", "mesa": "MESA 3", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_47883287"
    },
    {
      "id_merchant": "200000000160293", "num_serie": "P3C3240701018305", "producto": "CULQIFULL", "oferta": 89, "nbr_comercial": "Turismo palomino",
      "saleDate": "2025-07-01T10:00:00Z", "gpv_m0": 850, "trx_m0": 6, "gpv_m1": 2935, "trx_m1": 20, "gpv_m2": 3675.5, "trx_m2": 1, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX47883287", "assignedTo": "JESÚS EDUARDO SALAZAR NEYRA", "mesa": "MESA 3", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_47883287"
    },
    {
      "id_merchant": "200000000160335", "num_serie": "P3C3240701015243", "producto": "CULQIFULL", "oferta": 129, "nbr_comercial": "Inversiones Adalcarmona E.I.R.L.",
      "saleDate": "2025-07-01T10:00:00Z", "gpv_m0": 1001, "trx_m0": 5, "gpv_m1": 0, "trx_m1": 0, "gpv_m2": 0, "trx_m2": 0, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX16597144", "assignedTo": "MARCO ANTONIO GALVEZ AGURTO", "mesa": "MESA 2", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_16597144"
    },
    {
      "id_merchant": "200000000160291", "num_serie": "P3C3240701008790", "producto": "CULQIFULL", "oferta": 99, "nbr_comercial": "Lunatic Training",
      "saleDate": "2025-07-01T10:00:00Z", "gpv_m0": 1088, "trx_m0": 5, "gpv_m1": 3022.5, "trx_m1": 10, "gpv_m2": 1031.45, "trx_m2": 7, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX40189325", "assignedTo": "DANIEL LEANDRO RAMÍREZ MONTOYA", "mesa": "MESA 1", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_40189325"
    },
    {
      "id_merchant": "200000000166688", "num_serie": "P3C3240701001486", "producto": "CULQIFULL", "oferta": 139, "nbr_comercial": "PET SHOP EMPATADOS",
      "saleDate": "2025-08-01T10:00:00Z", "gpv_m0": 1300, "trx_m0": 10, "gpv_m1": 186.3, "trx_m1": 4, "gpv_m2": 0, "trx_m2": 0, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX40368414", "assignedTo": "JEAN PIERRE RAÚL GUILLÉN CANDÍA", "mesa": "MESA 2", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_40368414"
    },
    {
      "id_merchant": "200000000166636", "num_serie": "P3C3240701005652", "producto": "CULQIFULL", "oferta": 149, "nbr_comercial": "MYN ATELIER",
      "saleDate": "2025-08-01T10:00:00Z", "gpv_m0": 3160, "trx_m0": 5, "gpv_m1": 620, "trx_m1": 2, "gpv_m2": 0, "trx_m2": 0, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX40189325", "assignedTo": "DANIEL LEANDRO RAMÍREZ MONTOYA", "mesa": "MESA 1", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_40189325"
    },
    {
      "id_merchant": "200000000166619", "num_serie": "P3C3240701005278", "producto": "CULQIFULL", "oferta": 149, "nbr_comercial": "OPTICA LUIS",
      "saleDate": "2025-08-01T10:00:00Z", "gpv_m0": 1500, "trx_m0": 10, "gpv_m1": 500, "trx_m1": 2, "gpv_m2": 0, "trx_m2": 0, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX47883287", "assignedTo": "JESÚS EDUARDO SALAZAR NEYRA", "mesa": "MESA 3", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_47883287"
    },
    {
      "id_merchant": "200000000173319", "num_serie": "P3C3240701003296", "producto": "CULQIFULL", "oferta": 139, "nbr_comercial": "IMPERIO D Y E",
      "saleDate": "2025-09-01T10:00:00Z", "gpv_m0": 1926.11, "trx_m0": 28, "gpv_m1": 0, "trx_m1": 0, "gpv_m2": 0, "trx_m2": 0, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX77334195", "assignedTo": "JOSE ALEJANDRO PELAEZ CHECA", "mesa": "MESA 3", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_77334195"
    },
    {
      "id_merchant": "200000000173370", "num_serie": "P3C3240701008171", "producto": "CULQIFULL", "oferta": 79, "nbr_comercial": "BODEGA ALESSANDRA",
      "saleDate": "2025-09-01T10:00:00Z", "gpv_m0": 8056.7, "trx_m0": 839, "gpv_m1": 0, "trx_m1": 0, "gpv_m2": 0, "trx_m2": 0, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX46369175", "assignedTo": "JUAN JHONATHAN LINDO TORRES", "mesa": "MESA 1", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_46369175"
    },
    {
      "id_merchant": "200000000173370", "num_serie": "P3C3240701008148", "producto": "CULQIFULL", "oferta": 79, "nbr_comercial": "BODEGA ALESSANDRA",
      "saleDate": "2025-09-01T10:00:00Z", "gpv_m0": 26550.51, "trx_m0": 1630, "gpv_m1": 0, "trx_m1": 0, "gpv_m2": 0, "trx_m2": 0, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX46369175", "assignedTo": "JUAN JHONATHAN LINDO TORRES", "mesa": "MESA 1", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_46369175"
    },
    {
      "id_merchant": "200000000173447", "num_serie": "P3C3240701003307", "producto": "CULQIFULL", "oferta": 139, "nbr_comercial": "PRIVILEGE",
      "saleDate": "2025-09-01T10:00:00Z", "gpv_m0": 2884, "trx_m0": 50, "gpv_m1": 0, "trx_m1": 0, "gpv_m2": 0, "trx_m2": 0, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX77334195", "assignedTo": "JOSE ALEJANDRO PELAEZ CHECA", "mesa": "MESA 3", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_77334195"
    },
    {
      "id_merchant": "10419079530", "num_serie": "P3C3240701018314", "producto": "CULQIFULL", "oferta": 139, "nbr_comercial": "VILLANUEVA ALFARO MARLENI",
      "saleDate": "2025-09-01T10:00:00Z", "gpv_m0": 20, "trx_m0": 1, "gpv_m1": 0, "trx_m1": 0, "gpv_m2": 0, "trx_m2": 0, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX41907953", "assignedTo": "MARLENI ELIZABETH VILLANUEVA ALFARO", "mesa": "MESA 3", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_41907953"
    },
    {
      "id_merchant": "10749854661", "num_serie": "P3C3240701017709", "producto": "CULQIFULL", "oferta": 139, "nbr_comercial": "ZAPATA TELLO NAOMI NICOLE",
      "saleDate": "2025-09-01T10:00:00Z", "gpv_m0": 105.9, "trx_m0": 3, "gpv_m1": 0, "trx_m1": 0, "gpv_m2": 0, "trx_m2": 0, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX74985466", "assignedTo": "NAOMI NICOLE ZAPATA TELLO", "mesa": "MESA 3", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_74985466"
    },
    {
      "id_merchant": "10773341958", "num_serie": "P3C3240701005663", "producto": "CULQIFULL", "oferta": 139, "nbr_comercial": "PELAEZ CHECA JOSE ALEJANDRO",
      "saleDate": "2025-09-01T10:00:00Z", "gpv_m0": 12, "trx_m0": 1, "gpv_m1": 0, "trx_m1": 0, "gpv_m2": 0, "trx_m2": 0, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX77334195", "assignedTo": "JOSE ALEJANDRO PELAEZ CHECA", "mesa": "MESA 3", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_77334195"
    },
    {
      "id_merchant": "10755428190", "num_serie": "P3C3240701006509", "producto": "CULQIFULL", "oferta": 139, "nbr_comercial": "CERNA BORJA SMITH",
      "saleDate": "2025-09-01T10:00:00Z", "gpv_m0": 10, "trx_m0": 1, "gpv_m1": 0, "trx_m1": 0, "gpv_m2": 0, "trx_m2": 0, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX75542819", "assignedTo": "SMITH CERNA BORJA", "mesa": "MESA 3", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_75542819"
    },
    {
      "id_merchant": "10708529691", "num_serie": "P3C3240701006501", "producto": "CULQIFULL", "oferta": 139, "nbr_comercial": "VASQUEZ VASQUEZ ALEXIS VLADIMIR",
      "saleDate": "2025-09-01T10:00:00Z", "gpv_m0": 20, "trx_m0": 1, "gpv_m1": 0, "trx_m1": 0, "gpv_m2": 0, "trx_m2": 0, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX70852969", "assignedTo": "ALEXIS VLADIMIR VÁSQUEZ VÁSQUEZ", "mesa": "MESA 3", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_70852969"
    },
    {
      "id_merchant": "10715934371", "num_serie": "P3C3240701006519", "producto": "CULQIFULL", "oferta": 139, "nbr_comercial": "PAZ SUPO JANIER CARLOMAN",
      "saleDate": "2025-09-01T10:00:00Z", "gpv_m0": 10, "trx_m0": 1, "gpv_m1": 0, "trx_m1": 0, "gpv_m2": 0, "trx_m2": 0, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX71593437", "assignedTo": "JANIER CARLOMAN PAZ SUPO", "mesa": "MESA 3", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_71593437"
    },
    {
      id_merchant: "unassigned-1", num_serie: "P3C3240801001001", producto: "CULQIMINI", oferta: 59.00, nbr_comercial: "",
      gpv_m0: 0, trx_m0: 0, gpv_m1: 0, trx_m1: 0, gpv_m2: 0, trx_m2: 0, gpv_m3: 0, trx_m3: 0,
      cod_vendedor: undefined, assignmentStatus: 'Unassigned', mesa: "Lima", possessedBy: undefined
    },
    {
      id_merchant: "unassigned-2", num_serie: "P3C3240801001002", producto: "CULQIFULL", oferta: 149.00, nbr_comercial: "",
      gpv_m0: 0, trx_m0: 0, gpv_m1: 0, trx_m1: 0, gpv_m2: 0, trx_m2: 0, gpv_m3: 0, trx_m3: 0,
      cod_vendedor: "DEAX222222222", assignmentStatus: 'In Possession', mesa: "MESA 1", possessedBy: "usr_deax_222222222", assignmentDate: "2025-08-20T10:00:00Z"
    },
     {
      id_merchant: "unassigned-3", num_serie: "P3C3240801001003", producto: "CULQIFULL", oferta: 149.00, nbr_comercial: "",
      gpv_m0: 0, trx_m0: 0, gpv_m1: 0, trx_m1: 0, gpv_m2: 0, trx_m2: 0, gpv_m3: 0, trx_m3: 0,
      cod_vendedor: "DEAX26622137", assignmentStatus: 'In Possession', mesa: "MESA 1", possessedBy: "usr_deax_26622137", assignmentDate: "2025-07-15T10:00:00Z"
    },
    {
      id_merchant: "unassigned-4", num_serie: "P3C3-TEST-DANIEL-1", producto: "CULQIMINI", oferta: 99.00, nbr_comercial: "POS para Pruebas",
      gpv_m0: 0, trx_m0: 0, gpv_m1: 0, trx_m1: 0, gpv_m2: 0, trx_m2: 0, gpv_m3: 0, trx_m3: 0,
      cod_vendedor: "DEAX40189325", assignmentStatus: 'In Possession', mesa: "MESA 1", possessedBy: "usr_deax_40189325", assignmentDate: "2025-08-01T10:00:00Z"
    },
    {
      "id_merchant": "demo-sale-carlos", "num_serie": "P3C3-CARLOS-001", "producto": "CULQIFULL", "oferta": 149, "nbr_comercial": "Bodega de Carlos",
      "saleDate": "2025-09-10T10:00:00Z", "gpv_m0": 1250, "trx_m0": 25, "gpv_m1": 0, "trx_m1": 0, "gpv_m2": 0, "trx_m2": 0, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX100000001", "assignedTo": "CARLOS ENRIQUE BENDEZU ADRIAN", "mesa": "MESA 3", "assignmentStatus": "Accepted", "possessedBy": "usr_deax_100000001"
    },
    {
      "id_merchant": "demo-possession-carlos", "num_serie": "P3C3-CARLOS-002", "producto": "CULQIMINI", "oferta": 99, "nbr_comercial": "",
      "saleDate": undefined, "gpv_m0": 0, "trx_m0": 0, "gpv_m1": 0, "trx_m1": 0, "gpv_m2": 0, "trx_m2": 0, "gpv_m3": 0, "trx_m3": 0,
      "cod_vendedor": "DEAX100000001", "assignedTo": undefined, "mesa": "MESA 3", "assignmentStatus": "In Possession", "possessedBy": "usr_deax_100000001", "assignmentDate": "2025-08-01T10:00:00Z"
    }
];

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
    '2024-09-02': [{ date: new Date('2024-09-02T09:05:00'), name: 'DAILYM PRATO MALDONADO' }],
    '2024-09-03': [{ date: new Date('2024-09-03T09:01:00'), name: 'DAILYM PRATO MALDONADO' }, { date: new Date('2024-09-03T09:12:00'), name: 'JUAN JHONATHAN LINDO TORRES' }],
    '2024-09-04': [
        { date: new Date('2024-09-04T08:58:00'), name: 'DAILYM PRATO MALDONADO' },
        { date: new Date('2024-09-04T09:15:00'), name: 'JUAN JHONATHAN LINDO TORRES' }
    ],
    '2024-09-05': [
        { date: new Date('2024-09-05T09:03:00'), name: 'DAILYM PRATO MALDONADO' },
        { date: new Date('2024-09-05T08:55:00'), name: 'JUAN JHONATHAN LINDO TORRES' },
        { date: new Date('2024-09-05T09:00:00'), name: 'DANIEL LEANDRO RAMÍREZ MONTOYA' }
    ],
     '2024-09-06': [
        { date: new Date('2024-09-06T09:10:00'), name: 'JUAN JHONATHAN LINDO TORRES' },
        { date: new Date('2024-09-06T09:05:00'), name: 'DANIEL LEANDRO RAMÍREZ MONTOYA' },
    ],
     '2024-09-09': [
        { date: new Date('2024-09-09T08:45:00'), name: 'DAILYM PRATO MALDONADO' },
        { date: new Date('2024-09-09T09:00:00'), name: 'JUAN JHONATHAN LINDO TORRES' },
        { date: new Date('2024-09-09T09:02:00'), name: 'DANIEL LEANDRO RAMÍREZ MONTOYA' },
    ],
     '2024-09-10': [
        { date: new Date('2024-09-10T09:05:00'), name: 'DAILYM PRATO MALDONADO' },
        { date: new Date('2024-09-10T08:59:00'), name: 'JUAN JHONATHAN LINDO TORRES' },
    ],
    '2024-09-11': [
        { date: new Date('2024-09-11T09:03:00'), name: 'DAILYM PRATO MALDONADO' },
        { date: new Date('2024-09-11T09:00:00'), name: 'DANIEL LEANDRO RAMÍREZ MONTOYA' },
    ],
    '2024-09-12': [
        { date: new Date('2024-09-12T08:50:00'), name: 'JUAN JHONATHAN LINDO TORRES' },
        { date: new Date('2024-09-12T08:55:00'), name: 'DAILYM PRATO MALDONADO' },
        { date: new Date('2024-09-12T09:10:00'), name: 'DANIEL LEANDRO RAMÍREZ MONTOYA' },
    ]
};

    

    






