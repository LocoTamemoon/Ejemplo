import twilio from "twilio";
import { NumberProvider, NumberProviderOptions } from "./numberProvider";

export class TwilioNumberProvider implements NumberProvider {
  private client: twilio.Twilio;
  constructor(accountSid: string, authToken: string) {
    this.client = twilio(accountSid, authToken);
  }
  async searchAndPurchase(options: NumberProviderOptions): Promise<string> {
    const country = options.country || "US";
    const areaCode = options.areaCode ? Number(options.areaCode) : undefined;
    const res = await this.client.availablePhoneNumbers(country).local.list({ limit: 1, areaCode });
    if (!res.length) throw new Error("NO_NUMBER_AVAILABLE");
    const num = res[0].phoneNumber as string;
    const purchased = await this.client.incomingPhoneNumbers.create({ phoneNumber: num });
    return purchased.phoneNumber as string;
  }
}