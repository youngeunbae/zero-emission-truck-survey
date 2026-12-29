import { InfoTip } from '../../components/InfoTip.tsx';
import { simulatorContent, truckLabels } from '../../content/simulator.ts';
import { AttributeControl, type AttributeControlProps } from './AttributeControl.tsx';
import { AttributeLabel } from './AttributeLabel.tsx';
import { ATTRIBUTE_ROWS } from './attributeRows.ts';
import styles from './AttributeTable.module.css';
import { EvidenceTag } from './EvidenceTag.tsx';
import { visibleTrucks } from './simulatorState.ts';
import { TruckHeading } from './TruckHeading.tsx';

/** Tablet and wider: one row per attribute, one column per truck. */
export function AttributeTable(props: AttributeControlProps) {
  const text = simulatorContent.grid;
  const { parameters } = props.simulator;
  const trucks = visibleTrucks(props.settings.profile);
  return (
    <table className={styles.table}>
      <caption className="visually-hidden">{text.heading}</caption>
      <thead>
        <tr>
          <th scope="col" className={styles.settingColumn}>
            {text.settingColumn}
          </th>
          {trucks.map((truck) => (
            <th key={truck} scope="col" className={truck === 'dt' ? styles.narrow : undefined}>
              <TruckHeading truck={truck} />
              {truck === 'cngt' && (
                <InfoTip label={truckLabels.cngt}>
                  <p>{text.cngInfo}</p>
                </InfoTip>
              )}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {ATTRIBUTE_ROWS.map((row) => (
          <tr key={row.id}>
            <th scope="row">
              <AttributeLabel row={row} parameters={parameters} />
            </th>
            {trucks.map((truck) => (
              <td key={truck}>
                <AttributeControl row={row} truck={truck} {...props} />
                <EvidenceTag row={row} truck={truck} parameters={parameters} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
