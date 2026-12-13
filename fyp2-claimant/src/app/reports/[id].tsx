import { useLocalSearchParams } from 'expo-router';

import { ComingNext } from '@/components/coming-next';

export default function ReportDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ComingNext title={`Report #${id}`} />;
}
