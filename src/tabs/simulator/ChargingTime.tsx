import { useId } from 'react';
import { InfoTip } from '../../components/InfoTip.tsx';
import { simulatorContent } from '../../content/simulator.ts';
import type { Simulator } from '../../data/types.ts';
import { formatDuration, formatKw } from '../../format/numbers.ts';
import { chargingMinutes } from '../../model/chargingTime.ts';
import { valueOf } from '../../model/utilities.ts';
import styles from './ChargingTime.module.css';
import { PaperLink } from './PaperLink.tsx';
import type { SimulatorSettings } from './simulatorState.ts';

interface ChargingTimeProps {
  simulator: Simulator;
  settings: SimulatorSettings;
  onChargerChange: (kw: number) => void;
}

/** Battery-electric charging time, worked out from the range and the charger. */
export function ChargingTime({ simulator, settings, onChargerChange }: ChargingTimeProps) {
  const id = useId();
  const range = valueOf(settings.levels, 'bet_range');
  const text = simulatorContent.grid;
  const time = formatDuration(chargingMinutes(range, settings.chargerKw));
  return (
    <div>
      <div className={styles.charger}>
        <label htmlFor={id}>{text.charger}</label>
        <select
          id={id}
          className={styles.select}
          value={settings.chargerKw}
          onChange={(event) => onChargerChange(Number(event.target.value))}
        >
          {simulator.chargers_kw.map((kw) => (
            <option key={kw} value={kw}>
              {formatKw(kw)}
            </option>
          ))}
        </select>
      </div>
      <div className={styles.time}>
        <span className={styles.duration}>{time}</span>
        <InfoTip label={text.rows.refuel_time.short} tag={text.estimated}>
          <p>
            {text.estimatedInfo}
            <PaperLink />
            {text.estimatedInfoEnd}
          </p>
        </InfoTip>
      </div>
    </div>
  );
}
