import { Placeholder } from '../../components/Placeholder.tsx';
import { policyContent } from '../../content/policy.ts';
import { tabLabels } from '../../content/site.ts';

export function PolicyTab() {
  return <Placeholder heading={tabLabels.policy} text={policyContent.placeholder} />;
}
