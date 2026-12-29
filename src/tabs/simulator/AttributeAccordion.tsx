import { useId, useState } from 'react';
import { InfoTip } from '../../components/InfoTip.tsx';
import { simulatorContent, truckLabels } from '../../content/simulator.ts';
import { attributeLevels } from '../../data/selectors.ts';
import type { TruckId } from '../../data/types.ts';
import styles from './AttributeAccordion.module.css';
import { AttributeControl, type AttributeControlProps } from './AttributeControl.tsx';
import { AttributeLabel } from './AttributeLabel.tsx';
import { ATTRIBUTE_ROWS } from './attributeRows.ts';
import { EvidenceTag } from './EvidenceTag.tsx';
import { visibleTrucks } from './simulatorState.ts';
import { TruckHeading } from './TruckHeading.tsx';

/** Phones: one section per truck that opens and closes. */
export function AttributeAccordion(props: AttributeControlProps) {
  const [open, setOpen] = useState<readonly TruckId[]>(['bet']);
  const toggle = (truck: TruckId) =>
    setOpen(open.includes(truck) ? open.filter((t) => t !== truck) : [...open, truck]);
  return (
    <div className={styles.accordion}>
      {visibleTrucks(props.settings.profile).map((truck) => (
        <TruckSection
          key={truck}
          {...props}
          truck={truck}
          open={open.includes(truck)}
          onToggle={() => toggle(truck)}
        />
      ))}
    </div>
  );
}

interface TruckSectionProps extends AttributeControlProps {
  truck: TruckId;
  open: boolean;
  onToggle: () => void;
}

function TruckSection({ truck, open, onToggle, ...props }: TruckSectionProps) {
  const panelId = useId();
  const { simulator } = props;
  return (
    <section className={styles.section}>
      <h4 className={styles.heading}>
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <TruckHeading truck={truck} />
          <span aria-hidden="true" className={styles.arrow}>
            {open ? '▴' : '▾'}
          </span>
        </button>
      </h4>
      <div id={panelId} hidden={!open} className={styles.panel}>
        {truck === 'cngt' && (
          <p className={styles.note}>
            {truckLabels.cngt}
            <InfoTip label={truckLabels.cngt}>
              <p>{simulatorContent.grid.cngInfo}</p>
            </InfoTip>
          </p>
        )}
        {ATTRIBUTE_ROWS.map((row) => {
          const levels = attributeLevels(simulator, row.id, truck);
          const applies = levels.length > 0 || (row.id === 'refuel_time' && truck === 'bet');
          if (!applies) return null;
          return (
            <div key={row.id} className={styles.row}>
              <div className={styles.label}>
                <AttributeLabel
                  row={row}
                  parameters={simulator.parameters}
                  showTag={levels[0]?.control !== 'fixed'}
                />
                <EvidenceTag row={row} truck={truck} parameters={simulator.parameters} />
              </div>
              <AttributeControl row={row} truck={truck} {...props} />
            </div>
          );
        })}
      </div>
    </section>
  );
}
