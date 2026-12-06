import { useParams } from 'react-router';

import { EntryDetail } from '@/features/entries/EntryDetail';

export default function EntryPage() {
  const { id = '' } = useParams();
  // key resets component state when navigating between related entries.
  return <EntryDetail key={id} id={id} />;
}
