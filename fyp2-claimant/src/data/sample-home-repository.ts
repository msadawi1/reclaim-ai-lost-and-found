import type { HomeData, HomeRepository } from '@/data/types';

/**
 * SAMPLE DATA ONLY. Stands in for the FastAPI backend until it exists.
 * Every name, item and location below is invented for the UI preview.
 *
 * Switch `SAMPLE_SCENARIO` to preview the other home states.
 */
type SampleScenario = 'active' | 'firstRun' | 'error';
const SAMPLE_SCENARIO = 'active' as SampleScenario;

const SAMPLE_LATENCY_MS = 700;

const activeHome: HomeData = {
  claimantFirstName: 'Aisyah',
  reports: [
    {
      id: 'R-24817',
      itemType: 'backpack',
      title: 'Black backpack',
      lostLocation: 'Library, Level 2',
      lostOn: '11 Dec',
      status: 'matched',
      matchCount: 2,
    },
    {
      id: 'R-24790',
      itemType: 'water bottle',
      title: 'Steel water bottle',
      lostLocation: 'Main cafeteria',
      lostOn: '8 Dec',
      status: 'matched',
      matchCount: 1,
      activeCase: { id: 'C-0931', status: 'approved' },
    },
  ],
  pastReportCount: 1,
  events: [
    { id: 'E-3', kind: 'matchFound', reportId: 'R-24817', read: false },
    { id: 'E-2', kind: 'readyToCollect', reportId: 'R-24790', read: false },
    { id: 'E-1', kind: 'matchFound', reportId: 'R-24790', read: true },
  ],
  recentlyFound: [
    { id: 'F-512', itemType: 'umbrella', foundLocation: 'Library, Level 1' },
    { id: 'F-511', itemType: 'earphones', foundLocation: 'Lecture hall block' },
    { id: 'F-509', itemType: 'ID card', foundLocation: 'Student centre' },
    { id: 'F-508', itemType: 'keys', foundLocation: 'FCI building' },
    { id: 'F-506', itemType: 'laptop', foundLocation: 'Library, Level 2' },
    { id: 'F-503', itemType: 'wallet', foundLocation: 'Main cafeteria' },
  ],
  collectionPoint: {
    name: 'Security Department',
    hours: 'Mon–Fri, 8:30 AM – 5:30 PM',
    // TODO(open decision): replace with the Security Department's exact pin.
    mapsQuery: 'Security Department, Multimedia University Cyberjaya',
  },
};

const firstRunHome: HomeData = {
  ...activeHome,
  reports: [],
  pastReportCount: 0,
  events: [],
};

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const sampleHomeRepository: HomeRepository = {
  async getHome() {
    await delay(SAMPLE_LATENCY_MS);
    if (SAMPLE_SCENARIO === 'error') {
      throw new Error('Sample network failure');
    }
    return SAMPLE_SCENARIO === 'firstRun' ? firstRunHome : activeHome;
  },
};
