import { MemoryIntentRepo, MemoryAttemptRepo, MemoryOutbox } from "./infrastructure/memoryStore";
import { SimpleWhatsappAdapter } from "./messaging/adapters/simpleWhatsappAdapter";
import { MessageEngine } from "./messaging/engine";
import { MessageIntent } from "./domain/events";
import { basicEligibility } from "./policies/compliance";
import { NumberProvider } from "./infrastructure/numberProvider";
import { MockNumberProvider } from "./infrastructure/mockNumberProvider";
import { TwilioNumberProvider } from "./infrastructure/twilioNumberProvider";

function now() { return new Date(); }

async function main() {
  const intents = new MemoryIntentRepo();
  const attempts = new MemoryAttemptRepo();
  const outbox = new MemoryOutbox();
  const adapter = new SimpleWhatsappAdapter("virtual-001");
  const engine = new MessageEngine(intents, attempts, outbox, adapter, basicEligibility);
  let provider: NumberProvider;
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const providedNumber = process.env.TWILIO_PHONE_NUMBER;
  if (sid && token) {
    provider = new TwilioNumberProvider(sid, token);
  } else {
    provider = new MockNumberProvider();
  }
  const numberToUse = providedNumber || (await provider.searchAndPurchase({ country: "US" }));
  await adapter.rotateEndpoint(numberToUse);

  const intent: MessageIntent = {
    intentId: "intent-1",
    clienteId: "+5491112345678",
    tema: "cobranza",
    canal: "whatsapp",
    payload: "Hola, te recordamos tu deuda pendiente.",
    idempotencyKey: "cobranza-1-20260120",
    estado: "pendiente",
    createdAt: now(),
    updatedAt: now()
  };

  engine.scheduleIntent(intent);
  await engine.processOutbox();

  await adapter.rotateEndpoint("virtual-002");

  const intent2: MessageIntent = {
    intentId: "intent-2",
    clienteId: "+5491112345678",
    tema: "cobranza",
    canal: "whatsapp",
    payload: "Seguimos a disposición para resolver tu deuda.",
    idempotencyKey: "cobranza-2-20260120",
    estado: "pendiente",
    createdAt: now(),
    updatedAt: now()
  };

  engine.scheduleIntent(intent2);
  await engine.processOutbox();

  const final1 = intents.getById("intent-1");
  const final2 = intents.getById("intent-2");
  console.log(JSON.stringify({ intent1: final1, intent2: final2 }, null, 2));
}

main();