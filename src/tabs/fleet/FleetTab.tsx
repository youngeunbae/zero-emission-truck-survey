import { Placeholder } from '../../components/Placeholder.tsx';
import { fleetContent } from '../../content/fleet.ts';
import { tabLabels } from '../../content/site.ts';

export function FleetTab() {
  return <Placeholder heading={tabLabels.fleet} text={fleetContent.placeholder} />;
}
