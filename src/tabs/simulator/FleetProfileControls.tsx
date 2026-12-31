import { InfoTip } from '../../components/InfoTip.tsx';
import { RadioGroup } from '../../components/RadioGroup.tsx';
import { simulatorContent } from '../../content/simulator.ts';
import type { FleetProfile } from '../../model/fleetProfile.ts';
import styles from './FleetProfileControls.module.css';

const text = simulatorContent.profile;
const yesNo = [
  { value: 'yes', label: text.yes },
  { value: 'no', label: text.no },
] as const;

interface FleetProfileControlsProps {
  profile: FleetProfile;
  onChange: (profile: FleetProfile) => void;
}

export function FleetProfileControls({ profile, onChange }: FleetProfileControlsProps) {
  const set = (change: Partial<FleetProfile>) => onChange({ ...profile, ...change });
  return (
    <div className={styles.profile}>
      <RadioGroup
        label={text.fleetSize}
        options={[
          { value: 'small', label: text.small },
          { value: 'large', label: text.large },
        ]}
        info={
          <InfoTip label={text.fleetSize}>
            <p>{text.fleetSizeInfo}</p>
            <p>
              {text.fleetSizeSource}
              <i>{text.fleetSizeSourceTitle}</i>
            </p>
          </InfoTip>
        }
        value={profile.fleetSize}
        onChange={(fleetSize) => set({ fleetSize })}
      />
      {/* A large fleet is always a large company, so revenue wouldn't change anything. */}
      {profile.fleetSize === 'small' && (
        <RadioGroup
          label={text.revenue}
          info={
            <InfoTip label={text.revenue}>
              <p>{text.revenueInfo}</p>
            </InfoTip>
          }
          options={[
            { value: 'under_15m', label: text.under15m },
            { value: '15m_plus', label: text.over15m },
          ]}
          value={profile.revenue}
          onChange={(revenue) => set({ revenue })}
        />
      )}
      {/* "Yes" makes it a natural gas fleet in the model, which adds CNG to the choices. */}
      <YesNo
        label={text.naturalGas}
        note={text.naturalGasInfo}
        value={profile.segment === 'ngv'}
        onChange={(yes) => set({ segment: yes ? 'ngv' : 'non_ngv' })}
      />
      <YesNo
        label={text.betAdopter}
        note={text.betAdopterInfo}
        value={profile.betAdopter}
        onChange={(betAdopter) => set({ betAdopter })}
      />
      <YesNo
        label={text.hfcetAdopter}
        note={text.hfcetAdopterInfo}
        value={profile.hfcetAdopter}
        onChange={(hfcetAdopter) => set({ hfcetAdopter })}
      />
    </div>
  );
}

interface YesNoProps {
  label: string;
  note: string;
  value: boolean;
  onChange: (yes: boolean) => void;
}

function YesNo({ label, note, value, onChange }: YesNoProps) {
  return (
    <RadioGroup
      label={label}
      info={
        <InfoTip label={label}>
          <p>{note}</p>
        </InfoTip>
      }
      options={yesNo}
      value={value ? 'yes' : 'no'}
      onChange={(v) => onChange(v === 'yes')}
    />
  );
}
