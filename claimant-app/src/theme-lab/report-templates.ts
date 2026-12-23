/** DEV TOOL: one sample lost-item report per stage the home card can show. */
import { format } from 'date-fns';

import type { CaseStatus, LostItemReportSummary } from '@/shared/schemas/lost-report';

type ReportTemplate = {
  stage: string;
  report: Omit<LostItemReportSummary, 'id' | 'lostOn' | 'activeCase'> & { caseStatus?: CaseStatus };
};

export const REPORT_TEMPLATES: ReportTemplate[] = [
  {
    stage: 'Searching',
    report: {
      itemType: 'umbrella',
      title: 'Navy umbrella',
      lostLocation: 'FCI building',
      status: 'searching',
      matchCount: 0,
    },
  },
  {
    stage: 'Matched',
    report: {
      itemType: 'wallet',
      title: 'Brown wallet',
      lostLocation: 'Main cafeteria',
      status: 'matched',
      matchCount: 2,
    },
  },
  {
    stage: 'Verification pending',
    report: {
      itemType: 'laptop',
      title: 'Silver laptop',
      lostLocation: 'Library, Level 2',
      status: 'matched',
      matchCount: 1,
      caseStatus: 'verificationPending',
    },
  },
  {
    stage: 'Details unlocked',
    report: {
      itemType: 'earphones',
      title: 'White earbuds',
      lostLocation: 'Lecture hall block',
      status: 'matched',
      matchCount: 1,
      caseStatus: 'detailsReleased',
    },
  },
  {
    stage: 'Awaiting staff review',
    report: {
      itemType: 'keys',
      title: 'Keys on a red lanyard',
      lostLocation: 'Student centre',
      status: 'matched',
      matchCount: 1,
      caseStatus: 'awaitingStaffReview',
    },
  },
  {
    stage: 'Ready to collect',
    report: {
      itemType: 'glasses',
      title: 'Black glasses',
      lostLocation: 'Library, Level 3',
      status: 'matched',
      matchCount: 1,
      caseStatus: 'approved',
    },
  },
  {
    stage: 'Rejected',
    report: {
      itemType: 'phone',
      title: 'Black phone',
      lostLocation: 'FOM building',
      status: 'matched',
      matchCount: 1,
      caseStatus: 'rejected',
    },
  },
  {
    stage: 'Verification failed',
    report: {
      itemType: 'ID card',
      title: 'Student ID card',
      lostLocation: 'Main cafeteria',
      status: 'matched',
      matchCount: 1,
      caseStatus: 'verificationFailed',
    },
  },
];

let sequence = 0;

/** A fresh report from a template, with unique ids so the same stage can be added more than once. */
export function reportFromTemplate({ report }: ReportTemplate): LostItemReportSummary {
  sequence += 1;
  const { caseStatus, ...fields } = report;
  return {
    ...fields,
    id: `R-DEV-${sequence}`,
    lostOn: format(new Date(), 'd MMM'),
    activeCase: caseStatus && { id: `C-DEV-${sequence}`, status: caseStatus },
  };
}
