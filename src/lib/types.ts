export type UserRole = 'Executive' | 'Supervisor' | 'Coordinator' | 'HR' | 'Administrator';
export type Mesa = 'Lima' | 'Arequipa' | 'Chiclayo' | 'Tarapoto';

export type User = {
  id?: string;
  name: string;
  email: string;
  avatarUrl: string;
  role: UserRole;
  mesa?: Mesa; // Workspace or team location
  team?: string[]; // For supervisors/coordinators
};

export type PosDevice = {
  id_merchant: string;
  num_serie: string;
  producto: string;
  oferta: number;
  nbr_comercial: string;
  gpv_m0: number;
  trx_m0: number;
  gpv_m1: number;
  trx_m1: number;
  gpv_m2: number;
  trx_m2: number;
  gpv_m3: number;
  trx_m3: number;
  assignedTo?: string;
  assignmentStatus?: 'Unassigned' | 'Pending Acceptance' | 'Accepted';
};

export type Lead = {
  id: string;
  businessName: string;
  address: string;
  contactPerson: string;
  status: 'Visitado' | 'Contactado' | 'Nuevo';
  date: string;
};

export type Sale = {
  id: string;
  repLegalName: string;
  date: string;
  time: string;
  email: string;
  dni: string;
  phone: string;
  ruc: string;
  razonSocial: string;
  nombreComercial: string;
  address: string;
  reference: string;
  department: string;
  province: string;
  district: string;
  rubro: string;
  bank: string;
  accountType: 'ahorro' | 'corriente';
  accountNumber: string;
  cci?: string;
  equipment: 'culqi-full' | 'culqi-mini';
  equipmentCount: number;
  offeredRate: number;
  price: number;
  paymentType: 'yape' | 'plin' | 'transferencia' | 'efectivo';
  depositSchedule: 'regular' | 'fines-de-semana';
  posSerial: string;
  advisorName: string;
  advisorDni: string;
  supervisor: Mesa;
  additionalComments?: string;
  photoNegocioUrl?: string;
  photoPosUrl?: string;
  adendaTasaUrl?: string;
  adendaCostoCeroUrl?: string;
};
