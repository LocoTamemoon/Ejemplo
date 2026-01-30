export type ConsentStatus = "unknown" | "opt_in" | "opt_out";

export type ContactType = "telefono" | "email" | "whatsapp_id";

export interface ContactMethod {
  type: ContactType;
  value: string;
  preferred: boolean;
  validated: boolean;
}

export interface Consent {
  status: ConsentStatus;
  updatedAt: Date;
}

export interface Cliente {
  id: string;
  nombre: string;
  msisdn?: string;
  contactos: ContactMethod[];
  consentimiento: Consent;
}

export type DeudaEstado = "pendiente" | "pagada" | "vencida";

export interface Deuda {
  id: string;
  clienteId: string;
  monto: number;
  estado: DeudaEstado;
}

export type CasoEstado = "abierto" | "pausado" | "cerrado";

export interface CasoCobranza {
  id: string;
  clienteId: string;
  deudaId: string;
  estado: CasoEstado;
}