import { trackOnce } from '../../analytics/track.ts';
import { RadioGroup } from '../../components/RadioGroup.tsx';
import { SteppedSlider } from '../../components/SteppedSlider.tsx';
import { simulatorContent, truckLabels } from '../../content/simulator.ts';
import { attributeLevels } from '../../data/selectors.ts';
import type { Simulator, TruckId } from '../../data/types.ts';
import { valueOf } from '../../model/utilities.ts';
import styles from './AttributeControl.module.css';
import { controlLabel, fixedText, spokenLevel, type AttributeRow } from './attributeRows.ts';
import { ChargingTime } from './ChargingTime.tsx';
import type { SimulatorSettings } from './simulatorState.ts';

export interface AttributeControlProps {
  simulator: Simulator;
  settings: SimulatorSettings;
  onLevelChange: (variable: string, value: number) => void;
  onChargerChange: (kw: number) => void;
}

interface Props extends AttributeControlProps {
  row: AttributeRow;
  truck: TruckId;
}

/** One cell of the grid: a slider, a Yes/No choice, or grey fixed text,
 *  depending on what simulator.json says about this truck and attribute. */
export function AttributeControl(props: Props) {
  const { row, truck, simulator, settings, onLevelChange, onChargerChange } = props;
  const text = simulatorContent.grid;

  if (row.id === 'refuel_time' && truck === 'bet') {
    return (
      <ChargingTime simulator={simulator} settings={settings} onChargerChange={onChargerChange} />
    );
  }

  const levels = attributeLevels(simulator, row.id, truck);
  const first = levels[0];
  if (!first) {
    return (
      <span className={styles.fixed}>
        <span aria-hidden="true">—</span>
        <span className="visually-hidden">{text.notApplicable}</span>
      </span>
    );
  }
  const variable = first.variable;
  if (first.control === 'fixed' || variable === null) {
    return <span className={styles.fixed}>{fixedText(row.id, first)}</span>;
  }

  const label = controlLabel(row, truckLabels[truck]);
  const value = valueOf(settings.levels, variable);
  const change = (next: number) => onLevelChange(variable, next);
  const report = () => trackOnce('slider_change', { attribute: variable });

  if (first.control === 'radio') {
    return (
      <RadioGroup
        label={label}
        hideLabel
        // Yes first, as in the fleet profile.
        options={levels.map((l) => ({ value: String(l.value), label: l.display })).reverse()}
        value={String(value)}
        onChange={(v) => {
          change(Number(v));
          report();
        }}
      />
    );
  }
  return (
    <SteppedSlider
      label={label}
      outsideText={text.shadedZone}
      steps={levels.map((l) => ({
        value: l.value,
        display: l.display,
        spoken: spokenLevel(row, l),
        inTestedRange: l.in_tested_range !== false,
      }))}
      value={value}
      onChange={change}
      onSettled={report}
    />
  );
}
