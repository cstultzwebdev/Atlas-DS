import { EntryExplorer } from '@/features/entries/EntryExplorer';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function ExplorePage() {
  useDocumentTitle('Explore');
  return <EntryExplorer />;
}
