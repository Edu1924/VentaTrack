export type UserRole = 'Executive' | 'Supervisor' | 'Coordinator' | 'HR' | 'Administrator';

export type Mesa = {
  id: string;
  name: string;
  status: 'active' | 'inactive';
};

export type User = {
  id: string;
  name: string;
  email: string;
  password?: string;
  avatarUrl: string;
  role: UserRole;
  status: 'active' | 'inactive';
  mesa?: Mesa['name'];
  team?: string[]; // For coordinators managing supervisors
  supervisorId?: string; // For executives managed by supervisors/coordinators
  deaxCode?: string; // Unique vendor code from the sales report
  dni?: string;
  phone?: string;
  address?: string;
  startDate?: string;
};

export type PosDevice = {
  id_merchant: string;
  num_serie: string;
  producto: string;
  oferta: number;
  nbr_comercial: string;
  saleDate?: string; // Date of the sale
  gpv_m0: number;
  trx_m0: number;
  gpv_m1: number;
  trx_m1: number;
  gpv_m2: number;
  trx_m2: number;
  gpv_m3: number;
  trx_m3: number;
  gpv_m0_15d?: number; // Optional field for initial 15-day GPV
  assignedTo?: string; // To which executive it's sold/assigned
  possessedBy?: string; // Who has physical possession (user ID)
  cod_vendedor?: string; // DEAX code from the report
  assignmentStatus?: 'Unassigned' | 'Pending Acceptance' | 'Accepted' | 'In Possession';
  assignmentDate?: string; // Date when it was assigned to a person
  mesa: Mesa['name']; // Physical location of the device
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
  repLegalName: string;
  email: string;
  dni: string;
  phone: string;
  ruc: string;
  razonSocial: string;
  nombreComercial: string;
  address: string;
  reference?: string;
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
  additionalComments?: string;
  photoNegocioUrl?: any;
  photoPosUrl?: any;
  adendaTasaUrl?: any;
  adendaCostoCeroUrl?: any;
};

export interface LogoConfig {
  url: string;
  updatedAt: any; // Use 'any' for serverTimestamp compatibility
}

export interface RecaptchaConfig {
    enabled: boolean;
    siteKey: string;
    secretKey: string;
    updatedAt: any;
}

export interface ApiKeysConfig {
    sunat: string;
    updatedAt: any;
}
