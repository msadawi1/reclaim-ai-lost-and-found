import { useLocalSearchParams } from 'expo-router';

import { ComingNext } from '@/shared/components/coming-next';

export default function ReportDetailsScreen() {
  const { id, section } = useLocalSearchParams<{ id: string; section?: string }>();
  const opensAt = section && section !== 'overview' ? ` · ${section}` : '';
  return <ComingNext title={`Report #${id}${opensAt}`} />;
}
