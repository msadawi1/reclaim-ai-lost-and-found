import { useQuery } from '@tanstack/react-query';

import { type HomeRepository, sampleHomeRepository } from '../api';

export function useHomeData(repository: HomeRepository = sampleHomeRepository) {
  return useQuery({
    queryKey: ['claimant-home'],
    queryFn: () => repository.getHome(),
  });
}
