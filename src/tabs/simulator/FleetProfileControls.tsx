import { InfoTip } from '../../components/InfoTip.tsx';
import { RadioGroup } from '../../components/RadioGroup.tsx';
import { simulatorContent } from '../../content/simulator.ts';
import type { FleetProfile } from '../../model/fleetProfile.ts';
import styles from './FleetProfileControls.module.css';

const text = simulatorContent.profile;
const yesNo = [
  { value: 'no', label: text.no },
  { value: 'yes', label: text.yes },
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
      <RadioGroup
        label={text.fuels}
        options={[
          { value: 'non_ngv', label: text.dieselOnly },
          { value: 'ngv', label: text.dieselAndGas },
        ]}
        value={profile.segment}
        onChange={(segment) => set({ segment })}
      />
      <RadioGroup
        label={text.betAdopter}
        options={yesNo}
        value={profile.betAdopter ? 'yes' : 'no'}
        onChange={(v) => set({ betAdopter: v === 'yes' })}
      />
      <RadioGroup
        label={text.hfcetAdopter}
        options={yesNo}
        value={profile.hfcetAdopter ? 'yes' : 'no'}
        onChange={(v) => set({ hfcetAdopter: v === 'yes' })}
      />
    </div>
  );
}
