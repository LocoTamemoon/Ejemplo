export type Canal = "whatsapp" | "sms";

export type IntentEstado =
  | "pendiente"
  | "agendado"
  | "en_proceso"
  | "confirmado"
  | "fallido"
  | "cancelado"
  | "pausado";

export interface MessageIntent {
  intentId: string;
  clienteId: string;
  tema: string;
  canal: Canal;
  payload: string;
  programadoAt?: Date;
  prioridad?: number;
  idempotencyKey: string;
  estado: IntentEstado;
  motivoEstado?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type AttemptResultado =
  | "entregado"
  | "no_entregado"
  | "reintentar"
  | "rechazado";

export interface DeliveryAttempt {
  attemptId: string;
  intentId: string;
  canal: Canal;
  endpointId: string;
  providerMessageId?: string;
  resultado: AttemptResultado;
  retryCount: number;
  errorCode?: string;
  latenciaMs?: number;
  createdAt: Date;
}

export type InboundTipo = "texto" | "media";

export interface InboundEvent {
  inboundId: string;
  clienteId: string;
  canal: Canal;
  endpointId: string;
  correlationIntentId?: string;
  contenidoNormalizado: string;
  tipo: InboundTipo;
  createdAt: Date;
}
