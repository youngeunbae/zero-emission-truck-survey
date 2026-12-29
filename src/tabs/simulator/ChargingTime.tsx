import { useId } from 'react';
import { simulatorContent } from '../../content/simulator.ts';
import { attributeLevels } from '../../data/selectors.ts';
import type { Simulator } from '../../data/types.ts';
import { formatDuration, formatKw } from '../../format/numbers.ts';
import { chargingMinutes } from '../../model/chargingTime.ts';
import { valueOf } from '../../model/utilities.ts';
import styles from './ChargingTime.module.css';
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
  const rangeText =
    attributeLevels(simulator, 'range', 'bet').find((l) => l.value === range)?.display ?? '';
  const time = formatDuration(chargingMinutes(range, settings.chargerKw));
  return (
    <div>
      <div className={styles.charger}>
        <label htmlFor={id}>{simulatorContent.grid.charger}</label>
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
      <output htmlFor={id} className={styles.time}>
        {simulatorContent.grid.chargingTime(rangeText, time, formatKw(settings.chargerKw))}
      </output>
    </div>
  );
}
