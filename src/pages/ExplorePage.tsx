import { PositionExplorer } from '@/features/positions';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function ExplorePage() {
  useDocumentTitle('Explore');
  return <PositionExplorer />;
}
