import { Placeholder } from '../../components/Placeholder.tsx';
import { simulatorContent } from '../../content/simulator.ts';
import { tabLabels } from '../../content/site.ts';

export function SimulatorTab() {
  return <Placeholder heading={tabLabels.simulator} text={simulatorContent.placeholder} />;
}
