import { useQuery } from '@tanstack/react-query';

import { sampleHomeRepository } from '@/data/sample-home-repository';
import type { HomeRepository } from '@/data/types';

export function useHomeData(repository: HomeRepository = sampleHomeRepository) {
  return useQuery({
    queryKey: ['claimant-home'],
    queryFn: () => repository.getHome(),
  });
}
