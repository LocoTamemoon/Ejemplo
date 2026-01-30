import { MessageIntent, DeliveryAttempt } from "../domain/events";
import { IntentRepository, AttemptRepository, OutboxQueue } from "../domain/repositories";
import { ChannelAdapter } from "./adapters/channelAdapter";
import { EligibilityCheck } from "../policies/compliance";

export class MessageEngine {
  private intents: IntentRepository;
  private attempts: AttemptRepository;
  private outbox: OutboxQueue;
  private adapter: ChannelAdapter;
  private maxBatch = 10;
  private eligible: EligibilityCheck | undefined;
  constructor(intents: IntentRepository, attempts: AttemptRepository, outbox: OutboxQueue, adapter: ChannelAdapter, eligible?: EligibilityCheck) {
    this.intents = intents;
    this.attempts = attempts;
    this.outbox = outbox;
    this.adapter = adapter;
    this.eligible = eligible;
  }
  scheduleIntent(intent: MessageIntent) {
    this.intents.save(intent);
    if (!intent.programadoAt || intent.programadoAt <= new Date()) {
      this.outbox.enqueue(intent.intentId);
    }
  }
  async processOutbox() {
    const health = await this.adapter.healthCheck();
    const limit = health === "degraded" ? 3 : health === "open" ? 0 : this.maxBatch;
    if (limit === 0) return;
    const batch = this.outbox.dequeueBatch(limit);
    for (const id of batch) {
      const intent = this.intents.getById(id);
      if (!intent) continue;
      if (this.eligible && !this.eligible({ clienteId: intent.clienteId, payload: intent.payload, now: new Date() })) {
        intent.estado = "pausado";
        intent.updatedAt = new Date();
        this.intents.update(intent);
        continue;
      }
      intent.estado = "en_proceso";
      intent.updatedAt = new Date();
      this.intents.update(intent);
      const env = { toMsisdn: intent.clienteId, text: intent.payload, idempotencyKey: intent.idempotencyKey };
      const result = await this.adapter.send(env);
      const attempt: DeliveryAttempt = {
        attemptId: `${intent.intentId}-${Date.now()}`,
        intentId: intent.intentId,
        canal: intent.canal,
        endpointId: this.adapter.getEndpointId(),
        providerMessageId: result.providerMessageId,
        resultado: result.success ? "entregado" : result.errorCode === "TEMPORAL_ERROR" ? "reintentar" : "no_entregado",
        retryCount: this.attempts.getByIntent(intent.intentId).length,
        errorCode: result.errorCode,
        latenciaMs: result.latenciaMs,
        createdAt: new Date()
      };
      this.attempts.save(attempt);
      if (result.success) {
        intent.estado = "confirmado";
      } else if (attempt.resultado === "reintentar") {
        intent.estado = "pendiente";
        this.outbox.enqueue(intent.intentId);
      } else {
        intent.estado = "fallido";
        intent.motivoEstado = result.errorCode;
      }
      intent.updatedAt = new Date();
      this.intents.update(intent);
    }
  }
}