
// Definição de tipos para o contrato NFTCard

export interface NFTCard {
  mintCard: (to: string, initialBalance: number, cardLimit: number, cardType: string, tokenURI: string) => Promise<any>;
  addBalance: (tokenId: number, amount: number) => Promise<any>;
  makePayment: (tokenId: number, amount: number) => Promise<any>;
  setCardActive: (tokenId: number, active: boolean) => Promise<any>;
  getCardDetails: (tokenId: number) => Promise<[bigint, bigint, boolean, string]>;
  listCard: (tokenId: number, price: number) => Promise<any>;
  cancelListing: (tokenId: number) => Promise<any>;
  purchaseCard: (tokenId: number, options?: { value: bigint }) => Promise<any>;
  getListingDetails: (tokenId: number) => Promise<[bigint, boolean, string]>;
  ownerOf: (tokenId: number) => Promise<string>;
  queryFilter: (filter: any) => Promise<any[]>;
  filters: {
    Transfer: (from?: string | null, to?: string | null, tokenId?: number) => any;
    CardListed: () => any;
  };
}

export interface CardDetails {
  balance: number;
  limit: number;
  active: boolean;
  cardType: string;
}

export interface ListingDetails {
  price: number;
  isListed: boolean;
  seller: string;
}
