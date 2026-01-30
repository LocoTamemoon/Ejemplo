import { MessageIntent } from "../../domain/events";

export type ChannelHealth = "healthy" | "degraded" | "open";

export interface ChannelResult {
  success: boolean;
  providerMessageId?: string;
  errorCode?: string;
  latenciaMs?: number;
}

export interface MessageEnvelope {
  toMsisdn: string;
  text: string;
  idempotencyKey: string;
}

export interface ChannelAdapter {
  send(env: MessageEnvelope): Promise<ChannelResult>;
  receive(raw: unknown): Promise<void>;
  healthCheck(): Promise<ChannelHealth>;
  rotateEndpoint(newEndpointId: string): Promise<void>;
  getEndpointId(): string;
}