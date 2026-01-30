export interface NumberProviderOptions {
  country?: string;
  areaCode?: string;
}

export interface NumberProvider {
  searchAndPurchase(options: NumberProviderOptions): Promise<string>;
}