import { use, useEffect, useId, useState } from 'react';
import { track } from '../../analytics/track.ts';
import { simulatorContent } from '../../content/simulator.ts';
import { loadData } from '../../data/loaders.ts';
import { sectionSize } from '../../data/selectors.ts';
import type { Scenario } from '../../data/types.ts';
import { useMediaQuery } from '../../hooks/useMediaQuery.ts';
import type { FleetProfile } from '../../model/fleetProfile.ts';
import { choiceProbabilities, scenarioLevels } from '../../model/probabilities.ts';
import { AttributeAccordion } from './AttributeAccordion.tsx';
import { AttributeTable } from './AttributeTable.tsx';
import { FleetProfileControls } from './FleetProfileControls.tsx';
import { ResultsPanels } from './ResultsPanels.tsx';
import { resultViews, spokenResult } from './results.ts';
import { ScenarioButtons } from './ScenarioButtons.tsx';
import styles from './SimulatorTab.module.css';
import { activeScenario, defaultSettings, type SimulatorSettings } from './simulatorState.ts';
import { SpokenResults } from './SpokenResults.tsx';
import { StickyResults } from './StickyResults.tsx';
import { ZoneLegend } from './ZoneLegend.tsx';

// Closing a tab removes it from the page. The last settings are kept here (in memory
// only), so a visitor who follows the link to the policy tab finds them on return.
let lastSettings: SimulatorSettings | null = null;

// Works like a Shiny app: `settings` is the input, everything below is recalculated
// from it on each change.
export function SimulatorTab() {
  // use() waits for the file; DashboardTabs shows "Loading…" or an error meanwhile.
  const simulator = use(loadData('simulator'));
  const sampleSizes = use(loadData('sample_sizes'));
  const [settings, setSettings] = useState(() => lastSettings ?? defaultSettings(simulator));
  useEffect(() => {
    lastSettings = settings;
  }, [settings]);
  const isWide = useMediaQuery('(min-width: 48rem)');
  const scenarioHeading = useId();

  const active = activeScenario(simulator.scenarios, settings);
  const views = resultViews(choiceProbabilities(simulator, settings.levels, settings.profile));

  const change = (part: Partial<SimulatorSettings>) => setSettings((s) => ({ ...s, ...part }));
  const selectScenario = (scenario: Scenario) => {
    track('preset_select', { scenario: scenario.id });
    change({ levels: scenarioLevels(scenario) });
  };
  const grid = {
    simulator,
    settings,
    onLevelChange: (variable: string, value: number) =>
      setSettings((s) => ({ ...s, levels: { ...s.levels, [variable]: value } })),
    onChargerChange: (chargerKw: number) => change({ chargerKw }),
  };
  const text = simulatorContent;

  return (
    <div className={styles.simulator}>
      <header>
        <h2 className={styles.title}>{text.title}</h2>
        <p className={styles.subtitle}>{text.subtitle}</p>
        <p className={styles.source}>
          {text.source} {text.sampleBadge(sectionSize(sampleSizes, 'choice_model').n)}.
        </p>
        <p>{text.howTo}</p>
      </header>

      {/* The small result bars stay in view until this block ends, where the full
          results begin. */}
      <div className={styles.controls}>
        <section className={styles.card}>
          <h3 className={styles.heading}>{text.profile.heading}</h3>
          <FleetProfileControls
            profile={settings.profile}
            onChange={(profile) => change({ profile })}
          />
        </section>
        <section>
          <h3 id={scenarioHeading} className={styles.heading}>
            {text.scenarios.heading}
          </h3>
          <ScenarioButtons
            scenarios={simulator.scenarios}
            active={active}
            onSelect={selectScenario}
            labelledBy={scenarioHeading}
          />
        </section>
        <StickyResults views={[views.free, views.required]} />
        <section className={styles.grid}>
          <div className={styles.gridHeader}>
            <h3 className={styles.heading}>{text.grid.heading}</h3>
            <ZoneLegend />
          </div>
          {isWide ? <AttributeTable {...grid} /> : <AttributeAccordion {...grid} />}
        </section>
      </div>

      <ResultsPanels {...views} setup={describeSetup(settings.profile, active)} />
      <SpokenResults text={`${spokenResult(views.free)} ${spokenResult(views.required)}`} />
    </div>
  );
}

/** The fleet and scenario in one line, from the labels on screen. */
function describeSetup(profile: FleetProfile, active: string | null): string {
  const { profile: p, scenarios } = simulatorContent;
  const answer = (yes: boolean) => (yes ? p.yes : p.no);
  return [
    active === null ? scenarios.custom : (scenarios.labels[active] ?? active),
    `${p.fleetSize}: ${profile.fleetSize === 'small' ? p.small : p.large}`,
    ...(profile.fleetSize === 'small'
      ? [`${p.revenue}: ${profile.revenue === 'under_15m' ? p.under15m : p.over15m}`]
      : []),
    `${p.fuels}: ${profile.segment === 'ngv' ? p.dieselAndGas : p.dieselOnly}`,
    `${p.betAdopter} ${answer(profile.betAdopter)}`,
    `${p.hfcetAdopter} ${answer(profile.hfcetAdopter)}`,
  ].join(' · ');
}
