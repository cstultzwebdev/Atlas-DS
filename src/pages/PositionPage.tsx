import { useParams } from 'react-router';

import { PositionDetail } from '@/features/positions';

export default function PositionPage() {
  const { id = '' } = useParams();
  // key resets component state (the selected move) when following a link to another position.
  return <PositionDetail key={id} id={id} />;
}
