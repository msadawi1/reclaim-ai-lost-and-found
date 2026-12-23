import { SAMPLE_FOUND_ITEMS } from '@/shared/sample-data/found-items';
import type { LostItemReportSummary } from '@/shared/schemas/lost-report';

import type { HomeData } from './schemas';

export interface HomeRepository {
  getHome(): Promise<HomeData>;
}

/**
 * SAMPLE DATA ONLY. Stands in for the FastAPI backend until it exists.
 * Every name, item and location below is invented for the UI preview.
 *
 * Switch `SAMPLE_SCENARIO` to preview the other home states.
 */
type SampleScenario = 'active' | 'firstRun' | 'error';
const SAMPLE_SCENARIO = 'active' as SampleScenario;

const SAMPLE_LATENCY_MS = 700;
const RECENT_LIMIT = 6;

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
  recentlyFound: SAMPLE_FOUND_ITEMS.slice(0, RECENT_LIMIT),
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

// The dev Live settings panel adds and removes sample reports here; a reload resets them.
let sampleReports: LostItemReportSummary[] = SAMPLE_SCENARIO === 'firstRun' ? firstRunHome.reports : activeHome.reports;

export function addSampleReport(report: LostItemReportSummary) {
  sampleReports = [report, ...sampleReports];
}

export function removeSampleReport(id: string) {
  sampleReports = sampleReports.filter((report) => report.id !== id);
}

export const sampleHomeRepository: HomeRepository = {
  async getHome() {
    await delay(SAMPLE_LATENCY_MS);
    if (SAMPLE_SCENARIO === 'error') {
      throw new Error('Sample network failure');
    }
    const base = SAMPLE_SCENARIO === 'firstRun' ? firstRunHome : activeHome;
    return { ...base, reports: sampleReports };
  },
};
