import { InfoTip } from '../../components/InfoTip.tsx';
import { simulatorContent } from '../../content/simulator.ts';
import type { Parameter } from '../../data/types.ts';
import type { AttributeRow } from './attributeRows.ts';
import { EvidenceTag } from './EvidenceTag.tsx';

interface AttributeLabelProps {
  row: AttributeRow;
  parameters: readonly Parameter[];
  /** False for trucks where the setting is fixed: the tag would explain nothing. */
  showTag?: boolean;
}

/** An attribute's label with its ⓘ and "Weak evidence" tag. */
export function AttributeLabel({ row, parameters, showTag = true }: AttributeLabelProps) {
  const { lead, text, costs } = simulatorContent.grid.onsiteInfo;
  return (
    <>
      <span>{row.label}</span>{' '}
      {row.id === 'onsite' && (
        <InfoTip label={row.shortLabel}>
          <p>{lead}</p>
          <p>{text}</p>
          <ul>
            {costs.map(({ truck, items }) => (
              <li key={truck}>
                <b>{truck}</b>
                <ul>
                  {items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </InfoTip>
      )}
      {showTag && <EvidenceTag row={row} truck={null} parameters={parameters} />}
    </>
  );
}
