import { Placeholder } from '../../components/Placeholder.tsx';
import { chargingContent } from '../../content/charging.ts';
import { tabLabels } from '../../content/site.ts';

export function ChargingTab() {
  return <Placeholder heading={tabLabels.charging} text={chargingContent.placeholder} />;
}
