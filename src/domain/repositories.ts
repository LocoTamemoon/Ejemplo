import { MessageIntent, DeliveryAttempt, InboundEvent, IntentEstado } from "./events";

export interface IntentRepository {
  save(intent: MessageIntent): void;
  update(intent: MessageIntent): void;
  getById(id: string): MessageIntent | undefined;
  getByEstado(estado: IntentEstado): MessageIntent[];
}

export interface AttemptRepository {
  save(attempt: DeliveryAttempt): void;
  getByIntent(intentId: string): DeliveryAttempt[];
}

export interface InboundRepository {
  save(evt: InboundEvent): void;
  getByCliente(clienteId: string): InboundEvent[];
}

export interface OutboxQueue {
  enqueue(intentId: string): void;
  dequeueBatch(max: number): string[];
  size(): number;
}