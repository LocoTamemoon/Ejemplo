import { MessageIntent, DeliveryAttempt, InboundEvent, IntentEstado } from "../domain/events";
import { IntentRepository, AttemptRepository, InboundRepository, OutboxQueue } from "../domain/repositories";

export class MemoryIntentRepo implements IntentRepository {
  private store = new Map<string, MessageIntent>();
  save(intent: MessageIntent) { this.store.set(intent.intentId, intent); }
  update(intent: MessageIntent) { this.store.set(intent.intentId, intent); }
  getById(id: string) { return this.store.get(id); }
  getByEstado(estado: IntentEstado) { return Array.from(this.store.values()).filter(i => i.estado === estado); }
}

export class MemoryAttemptRepo implements AttemptRepository {
  private byIntent = new Map<string, DeliveryAttempt[]>();
  save(a: DeliveryAttempt) {
    const cur = this.byIntent.get(a.intentId) || [];
    cur.push(a);
    this.byIntent.set(a.intentId, cur);
  }
  getByIntent(intentId: string) { return this.byIntent.get(intentId) || []; }
}

export class MemoryInboundRepo implements InboundRepository {
  private byCliente = new Map<string, InboundEvent[]>();
  save(e: InboundEvent) {
    const cur = this.byCliente.get(e.clienteId) || [];
    cur.push(e);
    this.byCliente.set(e.clienteId, cur);
  }
  getByCliente(clienteId: string) { return this.byCliente.get(clienteId) || []; }
}

export class MemoryOutbox implements OutboxQueue {
  private q: string[] = [];
  enqueue(intentId: string) { this.q.push(intentId); }
  dequeueBatch(max: number) { const res = this.q.slice(0, max); this.q = this.q.slice(res.length); return res; }
  size() { return this.q.length; }
}