import { InfoTip } from '../../components/InfoTip.tsx';
import { simulatorContent } from '../../content/simulator.ts';
import type { Parameter, TruckId } from '../../data/types.ts';
import { formatPValue } from '../../format/numbers.ts';
import type { AttributeRow } from './attributeRows.ts';
import { EVIDENCE_CHECKS, isWeakEvidence, robustPValues } from './simulatorState.ts';

interface EvidenceTagProps {
  row: AttributeRow;
  /** The truck's own cell, or null for the row label (tags that apply to every truck). */
  truck: TruckId | null;
  parameters: readonly Parameter[];
}

/** "Weak evidence" tag, shown when the estimates behind a control aren't
 *  significant (robust p > 0.05). Read from the data, so it follows the model. */
export function EvidenceTag({ row, truck, parameters }: EvidenceTagProps) {
  const id = row.evidence;
  if (!id || EVIDENCE_CHECKS[id].truck !== truck || !isWeakEvidence(parameters, id)) return null;
  const text = simulatorContent.weakEvidence;
  const [first = 1, second = 1] = robustPValues(parameters, id);
  const note = id === 'ocost' ? text.ocost(formatPValue(first), formatPValue(second)) : text[id];
  return (
    <InfoTip label={row.shortLabel} tag={text.tag}>
      <p>{note}</p>
    </InfoTip>
  );
}
