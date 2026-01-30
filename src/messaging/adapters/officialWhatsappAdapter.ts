import { ChannelAdapter, ChannelResult, ChannelHealth, MessageEnvelope } from "./channelAdapter";

export class OfficialWhatsappAdapter implements ChannelAdapter {
  private endpointId: string;
  constructor(endpointId: string) { this.endpointId = endpointId; }
  async send(env: MessageEnvelope): Promise<ChannelResult> {
    return { success: false, errorCode: "NOT_IMPLEMENTED" };
  }
  async receive(raw: unknown): Promise<void> { return; }
  async healthCheck(): Promise<ChannelHealth> { return "healthy"; }
  async rotateEndpoint(newEndpointId: string): Promise<void> { this.endpointId = newEndpointId; }
  getEndpointId(): string { return this.endpointId; }
}