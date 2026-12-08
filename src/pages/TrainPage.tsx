import { useSearchParams } from 'react-router';

import { Tabs, TabsList, TabsPanel, TabsTab } from '@/components/ui';
import { PathFinder } from '@/features/train/PathFinder';
import { Roll } from '@/features/train/Roll';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

type Tab = 'roll' | 'path';

/**
 * Train: simulated rolls, and a path finder for getting from one position to another. The tab is
 * in the URL (?tab=path) so either view can be linked to.
 */
export default function TrainPage() {
  const [params, setParams] = useSearchParams();
  const tab: Tab = params.get('tab') === 'path' ? 'path' : 'roll';
  useDocumentTitle(tab === 'path' ? 'Path finder · Train' : 'Train');

  return (
    <section aria-labelledby="train-heading" className="flex flex-col gap-6">
      <div>
        <h1 id="train-heading" className="type-display-md">
          Train
        </h1>
        <p className="mt-1 type-body-md text-fg-muted">
          {tab === 'path'
            ? 'Find the fewest moves from where you are to where you want to be.'
            : 'Watch a simulated no-gi roll, built move by move from GrappleMap.'}
        </p>
      </div>

      <Tabs
        value={tab}
        onValueChange={(v: Tab) =>
          // Each view keeps its own settings in the URL; switching starts the other one fresh.
          setParams(v === 'path' ? { tab: 'path' } : {}, { replace: false })
        }
      >
        <TabsList>
          <TabsTab value="roll">Roll</TabsTab>
          <TabsTab value="path">Path finder</TabsTab>
        </TabsList>
        <TabsPanel value="roll">{tab === 'roll' && <Roll />}</TabsPanel>
        <TabsPanel value="path">{tab === 'path' && <PathFinder />}</TabsPanel>
      </Tabs>

      <p className="type-caption text-fg-muted">
        Moves and positions from{' '}
        <a
          href="https://github.com/Eelis/GrappleMap"
          className="underline underline-offset-2 hover:text-fg"
        >
          GrappleMap
        </a>{' '}
        (public domain).{' '}
        {tab === 'path'
          ? 'Routes are real recorded moves, chained together.'
          : 'Rolls are simulated: each step is a recorded technique, the sequence is generated.'}
      </p>
    </section>
  );
}
