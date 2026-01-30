import { ChannelAdapter, ChannelResult, ChannelHealth, MessageEnvelope } from "./channelAdapter";

export class SimpleWhatsappAdapter implements ChannelAdapter {
  private endpointId: string;
  private sentKeys = new Set<string>();
  constructor(endpointId: string) { this.endpointId = endpointId; }
  async send(env: MessageEnvelope): Promise<ChannelResult> {
    const start = Date.now();
    if (this.sentKeys.has(env.idempotencyKey)) {
      return { success: true, providerMessageId: env.idempotencyKey, latenciaMs: Date.now() - start };
    }
    const p = Math.random();
    if (p < 0.85) {
      this.sentKeys.add(env.idempotencyKey);
      return { success: true, providerMessageId: `${this.endpointId}-${Date.now()}`, latenciaMs: Date.now() - start };
    }
    if (p < 0.95) {
      return { success: false, errorCode: "TEMPORAL_ERROR", latenciaMs: Date.now() - start };
    }
    return { success: false, errorCode: "BLOCKED", latenciaMs: Date.now() - start };
  }
  async receive(raw: unknown): Promise<void> { return; }
  async healthCheck(): Promise<ChannelHealth> {
    const r = Math.random();
    if (r < 0.8) return "healthy";
    if (r < 0.95) return "degraded";
    return "open";
  }
  async rotateEndpoint(newEndpointId: string): Promise<void> { this.endpointId = newEndpointId; }
  getEndpointId(): string { return this.endpointId; }
}