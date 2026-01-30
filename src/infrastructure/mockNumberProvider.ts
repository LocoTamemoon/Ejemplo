import { NumberProvider, NumberProviderOptions } from "./numberProvider";

export class MockNumberProvider implements NumberProvider {
  async searchAndPurchase(options: NumberProviderOptions): Promise<string> {
    const cc = options.country || "US";
    const p = Math.floor(1000000 + Math.random() * 8999999);
    if (cc === "US") return `+1555${p}`;
    if (cc === "AR") return `+54911${p}`;
    return `+999${p}`;
  }
}