export interface Donation {
  id: string;
  donator: string;
  amount: number; // in ETH
  timestamp: number;
}

export interface Campaign {
  id: string;
  owner: string;
  title: string;
  description: string;
  target: number; // in ETH
  deadline: number; // unix timestamp in ms
  image: string;
  amountCollected: number; // in ETH
  withdrawn: boolean;
  donators: Donation[];
}

export interface WalletAccount {
  address: string;
  label: string;
  balance: number; // in ETH
  avatar: string;
}

export type NetworkType = 'sepolia' | 'mainnet';

export interface BlockchainTx {
  hash: string;
  blockNumber: number;
  from: string;
  to: string;
  value: number; // in ETH
  gasUsed: number;
  status: 'pending' | 'success' | 'failed';
  method: string;
  timestamp: number;
}

export interface ContractEvent {
  id: string;
  name: 'CampaignCreated' | 'Donated' | 'Withdrawn' | 'Refunded';
  campaignId: string;
  parameters: { [key: string]: any };
  timestamp: number;
  blockNumber: number;
}
