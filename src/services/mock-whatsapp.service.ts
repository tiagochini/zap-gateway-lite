import type { InstanceState, SendPdfPayload, SendTextPayload } from '../types/instance.types.js';

export class MockWhatsappService {
  private readonly instances = new Map<string, InstanceState>();

  async start(instance: string): Promise<InstanceState> {
    const current = this.getOrCreate(instance);
    current.status = 'connected';
    current.lastConnectionAt = new Date().toISOString();
    current.qr = undefined;
    current.qrBase64 = undefined;
    console.log(`[mock:${instance}] instance started`);
    return current;
  }

  getQrCode(instance: string): InstanceState {
    const current = this.getOrCreate(instance);
    current.status = 'connected';
    current.lastConnectionAt ??= new Date().toISOString();
    return current;
  }

  getStatus(instance: string): InstanceState {
    return this.getOrCreate(instance);
  }

  async sendText(instance: string, payload: SendTextPayload): Promise<void> {
    this.ensureMockConnected(instance);
    console.log(`[mock:${instance}] text to ${payload.phone}: ${payload.message}`);
  }

  async sendPdf(instance: string, payload: SendPdfPayload): Promise<void> {
    this.ensureMockConnected(instance);
    console.log(`[mock:${instance}] pdf to ${payload.phone}: ${payload.fileUrl}`);
  }

  async logout(instance: string): Promise<void> {
    const current = this.getOrCreate(instance);
    current.status = 'disconnected';
    current.socket = undefined;
    current.qr = undefined;
    current.qrBase64 = undefined;
    this.instances.delete(instance);
    console.log(`[mock:${instance}] instance disconnected`);
  }

  private getOrCreate(instance: string): InstanceState {
    const current = this.instances.get(instance);

    if (current) {
      return current;
    }

    const created: InstanceState = {
      name: instance,
      status: 'idle',
    };

    this.instances.set(instance, created);
    return created;
  }

  private ensureMockConnected(instance: string): void {
    const current = this.getOrCreate(instance);
    current.status = 'connected';
    current.lastConnectionAt ??= new Date().toISOString();
  }
}
