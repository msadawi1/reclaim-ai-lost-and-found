import { useQuery } from '@tanstack/react-query';

import { sampleFoundItemsRepository } from '@/data/sample-found-items-repository';
import type { FoundItemsRepository } from '@/data/types';

/** Full found-item list for search. */
export function useFoundItems(repository: FoundItemsRepository = sampleFoundItemsRepository) {
  return useQuery({
    queryKey: ['found-items'],
    queryFn: () => repository.listFoundItems(),
  });
}
