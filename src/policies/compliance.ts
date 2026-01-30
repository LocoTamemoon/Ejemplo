export interface EligibilityInput {
  clienteId: string;
  payload: string;
  now: Date;
}

export type EligibilityCheck = (input: EligibilityInput) => boolean;

export function basicEligibility(input: EligibilityInput): boolean {
  const h = input.now.getHours();
  if (h < 9 || h >= 18) return false;
  if (input.payload.length > 320) return false;
  return true;
}