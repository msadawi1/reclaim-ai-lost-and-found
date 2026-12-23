import { SAMPLE_FOUND_ITEMS } from '@/shared/sample-data/found-items';
import type { FoundItemListing } from '@/shared/schemas/found-item';

export interface FoundItemsRepository {
  /** Every found item a claimant may browse, newest first, disclosure-safe. */
  listFoundItems(): Promise<FoundItemListing[]>;
}

/** SAMPLE DATA ONLY. Stands in for the FastAPI backend until it exists. */
const SAMPLE_LATENCY_MS = 500;

export const sampleFoundItemsRepository: FoundItemsRepository = {
  async listFoundItems() {
    await new Promise((resolve) => setTimeout(resolve, SAMPLE_LATENCY_MS));
    return SAMPLE_FOUND_ITEMS;
  },
};
