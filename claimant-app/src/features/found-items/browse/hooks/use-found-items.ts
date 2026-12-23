import { useQuery } from '@tanstack/react-query';

import { type FoundItemsRepository, sampleFoundItemsRepository } from '../api';

/** Full found-item list for search. */
export function useFoundItems(repository: FoundItemsRepository = sampleFoundItemsRepository) {
  return useQuery({
    queryKey: ['found-items'],
    queryFn: () => repository.listFoundItems(),
  });
}
