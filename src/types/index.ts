export type Role = "farmer" | "cooperative" | "extension" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  location: string;
  status: "Active" | "Inactive";
  registered: string;
}

export interface Crop {
  id: string;
  name: string;
  category: string;
  varieties: string[];
  pilot?: boolean;
  status: "Active" | "Inactive";
}

export interface HarvestBatch {
  id: string;
  crop: string;
  variety: string;
  harvestDate: string;
  quantity: number;
  location: string;
  maturity: string;
  storage: string;
  status: "Good" | "Attention" | "High risk";
  owner: string;
  risk: number;
}

export interface StorageRecord {
  id: string;
  batchId: string;
  type: string;
  location: string;
  temperature?: number;
  humidity?: number;
  duration: number;
  handling: string;
  recorded: string;
  completeness: number;
}

export interface Market {
  id: string;
  name: string;
  region: string;
  status: "Active" | "Inactive";
  records: number;
}

export interface MarketPrice {
  id: string;
  crop: string;
  market: string;
  date: string;
  price: number;
  source: string;
  status: "Observed" | "Synthetic" | "Estimated";
}

export interface MarketOffer {
  id: string;
  crop: string;
  market: string;
  quantity: number;
  price: number;
  date: string;
  source: string;
  availability: "Available" | "Limited" | "Expired";
}

export interface DataSource {
  id: string;
  name: string;
  category: string;
  cropCoverage: string;
  marketCoverage: string;
  updated: string;
  completeness: number;
  status: "Observed Data" | "Synthetic Data" | "Outdated Data" | "Insufficient Data";
}

export interface AdvisoryRecord {
  id: string;
  farmer: string;
  batch: string;
  date: string;
  topic: string;
  status: "Completed" | "Follow-up";
}

export interface DecisionRecord {
  id: string;
  date: string;
  batch: string;
  crop: string;
  now: number;
  later: number;
  preferred: "Sell now" | "Store & sell later";
}
