import { truckLabels } from '../../content/simulator.ts';
import type { TruckId } from '../../data/types.ts';
import { truckColor } from './attributeRows.ts';
import styles from './TruckHeading.module.css';

/** A truck's name with its color, as used in the result bars. */
export function TruckHeading({ truck }: { truck: TruckId }) {
  return (
    <span className={styles.heading}>
      <span
        className={styles.swatch}
        style={{ backgroundColor: truckColor(truck) }}
        aria-hidden="true"
      />
      {truckLabels[truck]}
    </span>
  );
}
