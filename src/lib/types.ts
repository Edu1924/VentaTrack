export type User = {
  name: string;
  email: string;
  avatarUrl: string;
  role: 'Executive' | 'Supervisor' | 'Coordinator' | 'HR';
  team?: string[];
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
