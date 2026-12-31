import { useEffect, useRef, useState } from 'react';
import { track } from '../../analytics/track.ts';
import { simulatorContent } from '../../content/simulator.ts';
import { sectionSize } from '../../data/selectors.ts';
import type { Scenario } from '../../data/types.ts';
import { useData } from '../../hooks/useData.ts';
import { useMediaQuery } from '../../hooks/useMediaQuery.ts';
import type { FleetProfile } from '../../model/fleetProfile.ts';
import { choiceProbabilities, scenarioLevels } from '../../model/probabilities.ts';
import { AttributeAccordion } from './AttributeAccordion.tsx';
import { AttributeTable } from './AttributeTable.tsx';
import { FleetProfileControls } from './FleetProfileControls.tsx';
import { PaperLink } from './PaperLink.tsx';
import { QuickResults } from './QuickResults.tsx';
import { ResultsPanels } from './ResultsPanels.tsx';
import { resultViews, spokenResult } from './results.ts';
import { ScenarioButtons } from './ScenarioButtons.tsx';
import styles from './SimulatorTab.module.css';
import { activeScenario, defaultSettings, type SimulatorSettings } from './simulatorState.ts';
import { SpokenResults } from './SpokenResults.tsx';
import { ZoneLegend } from './ZoneLegend.tsx';

// Closing a tab removes it from the page. The last settings are kept here (in memory
// only), so a visitor who follows the link to the policy tab finds them on return.
let lastSettings: SimulatorSettings | null = null;

// Works like a Shiny app: `settings` is the input, everything below is recalculated
// from it on each change.
export function SimulatorTab() {
  const simulator = useData('simulator');
  const { n } = sectionSize(useData('sample_sizes'), 'choice_model');
  const [settings, setSettings] = useState(() => lastSettings ?? defaultSettings(simulator));
  useEffect(() => {
    lastSettings = settings;
  }, [settings]);
  const isWide = useMediaQuery('(min-width: 48rem)');
  const inputs = useRef<HTMLDivElement>(null);
  const fullBar = useRef<HTMLDivElement>(null);
  const resultsHeading = useRef<HTMLHeadingElement>(null);

  const active = activeScenario(simulator.scenarios, settings);
  const views = resultViews(choiceProbabilities(simulator, settings.levels, settings.profile));

  const change = (part: Partial<SimulatorSettings>) => setSettings((s) => ({ ...s, ...part }));
  const selectScenario = (scenario: Scenario) => {
    track('preset_select', { scenario: scenario.id });
    change({ levels: scenarioLevels(scenario), custom: false });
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
        <p>{text.intro.about(n)}</p>
        <p>
          {text.intro.explore}
          <i>{text.intro.free}</i>
          {text.intro.and}
          <i>{text.intro.required}</i>.
        </p>
        <p>{text.intro.start}</p>
        <p className={styles.source}>
          {text.intro.sourceAuthors}
          <i>{text.intro.sourceTitle}</i>
          {text.intro.sourceVenue}(
          <i>
            <PaperLink name={text.paper.nameInSource} />
          </i>
          )
        </p>
      </header>

      {/* Grey areas are what the visitor sets; the white area below is what comes out. */}
      <div className={styles.stage}>
        <div ref={inputs}>
          <section className={styles.card}>
            <h3 className={styles.heading}>{text.profile.heading}</h3>
            <FleetProfileControls
              profile={settings.profile}
              onChange={(profile) => change({ profile })}
            />
          </section>
          <section className={styles.card}>
            <h3 className={styles.heading}>{text.scenarios.heading}</h3>
            <ScenarioButtons
              scenarios={simulator.scenarios}
              active={active}
              onSelect={selectScenario}
              onCustom={() => change({ custom: true })}
            />
            {isWide ? <AttributeTable {...grid} /> : <AttributeAccordion {...grid} />}
            <ZoneLegend />
          </section>
        </div>

        <ResultsPanels
          {...views}
          simulator={simulator}
          headingRef={resultsHeading}
          barRef={fullBar}
          n={n}
          setup={describeSetup(settings.profile, active)}
        />
        <QuickResults
          views={[views.free, views.required]}
          inputs={inputs}
          fullBar={fullBar}
          resultsHeading={resultsHeading}
        />
      </div>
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
    `${p.naturalGas} ${answer(profile.segment === 'ngv')}`,
    `${p.betAdopter} ${answer(profile.betAdopter)}`,
    `${p.hfcetAdopter} ${answer(profile.hfcetAdopter)}`,
  ].join(' · ');
}
