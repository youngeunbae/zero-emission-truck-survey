// On-screen text for the Choice simulator tab. Wording follows docs/design.md §3
// and Appendix A; edit text here, not in components.
import type { TruckId } from '../data/types.ts';

export const simulatorContent = {
  title: 'Truck choice simulator',
  subtitle:
    'See how truck prices, running costs, driving range and charging or refueling access could change which trucks fleets choose.',
  source: 'Source: Bae et al. (2025), Choice Experiment paper.',
  sampleBadge: (n: number) => `Based on ${n} fleets that did the truck-choice tasks.`,
  howTo:
    'Choose a fleet profile and a scenario, or move the sliders. The results update as you go.',
  compareNote: 'Use the fleet profile above to compare fleet types.',
  paper: {
    name: 'Choice Experiment paper',
    url: 'https://escholarship.org/uc/item/2sf928j3',
  },

  profile: {
    heading: 'Fleet profile',
    fleetSize: 'Fleet size',
    small: 'Small (20 trucks or fewer)',
    large: 'Large (more than 20)',
    revenue: 'Annual revenue',
    under15m: 'Under $15M',
    over15m: '$15M or more',
    revenueInfo:
      'Company size is set from your answers. A small company runs 20 trucks or fewer and earns under $15 million a year. Every other fleet counts as a large company. Company size changes how much a nearby off-site station matters.',
    fuels: 'Fuels the fleet uses now',
    dieselOnly: 'Diesel only',
    dieselAndGas: 'Diesel and natural gas',
    betAdopter: 'Already runs battery-electric trucks?',
    hfcetAdopter: 'Already runs hydrogen trucks?',
    yes: 'Yes',
    no: 'No',
  },

  scenarios: {
    heading: 'Scenario',
    custom: 'Custom',
    labels: {
      today: "Today's market",
      enhanced_policy: 'Enhanced policy support',
      next_gen_zev: 'Next-generation ZEVs',
    } as Record<string, string>,
  },

  grid: {
    heading: 'Truck settings',
    settingColumn: 'Setting',
    cngInfo:
      'In the survey, fleets that already ran natural gas trucks (compressed or liquefied) were offered a compressed natural gas (CNG) truck.',
    onsiteInfo: {
      lead: 'Fleets saw this note in the survey:',
      text: 'The total costs for constructing the infrastructure include both the purchase and installation of fueling/charging equipment. Such construction costs vary depending on a scale of the facilities (e.g., the number of chargers or filling hoses). Approximate average costs are as follows:',
      items: [
        'For BETs: 1) $80,000 per 50 kW charger; 2) $160,000 per 150 kW charger; 3) $250,000 per 350 kW charger; and 4) $480,000 per 1 MW charger.',
        'For HFCETs: $2M for a fast-fill station.',
      ],
    },
    testedZone: 'Tested in the survey',
    shadedZone: 'Outside tested range',
    zoneInfo:
      'Clear parts of each slider show the levels fleets saw in the survey. Results in the shaded parts are less certain.',
    charger: 'Charger',
    chargingTime: (range: string, time: string, charger: string) =>
      `${range} · ${time} on a ${charger} charger`,
    notApplicable: 'Not applicable',
    spokenZone: (inside: boolean) =>
      inside ? 'inside the tested range' : 'outside the tested range',
    /** `short` and `unit` are for screen readers, e.g. "Purchase price", "150% of diesel". */
    rows: {
      pcost: {
        label: 'Purchase price (compared with diesel, after incentives)',
        short: 'Purchase price',
        unit: 'of diesel',
      },
      ocost: {
        label: 'Fuel and maintenance cost (compared with diesel)',
        short: 'Fuel and maintenance cost',
        unit: 'of diesel',
      },
      range: { label: 'Driving range on a full charge or tank', short: 'Driving range' },
      offsite_binary: {
        label: 'Off-site charging or fueling station within 20 minutes',
        short: 'Off-site station within 20 minutes',
      },
      onsite: {
        label: 'Share of on-site station cost the fleet pays (after incentives)',
        short: 'Share of on-site station cost the fleet pays',
      },
      emission: { label: 'Emissions (compared with diesel)', short: 'Emissions' },
      refuel_time: { label: 'Charging or refueling time', short: 'Charging or refueling time' },
    },
  },

  weakEvidence: {
    tag: 'Weak evidence',
    ocost: (pSmall: string, pLarge: string) =>
      `In the survey data, the effect of this setting is not statistically clear for either small or large fleets (p = ${pSmall} and ${pLarge}), though the evidence is somewhat stronger for large fleets.`,
    offsite: 'This mattered mainly for small companies, and even there the evidence is weak.',
    onsiteHfcet: 'In the survey data, this setting has no clear effect on choices.',
  },

  results: {
    freeTitleDiesel: 'Free choice: zero-emission or diesel',
    freeTitleGas: 'Free choice: zero-emission, diesel or CNG',
    requiredTitle: 'If a zero-emission truck were required',
    freeShort: 'Free choice',
    requiredShort: 'If required',
    requiredNote:
      'This shows which zero-emission truck fleets would pick if they had to buy one. In reality, if zero-emission trucks were not yet competitive on price or technology, many fleets might respond in other ways, such as delaying truck purchases as long as possible. See the ',
    requiredNoteLink: 'Policy & technologies tab',
    requiredNoteEnd: ' for how fleets planned to respond to the 2024 mandate.',
    caption:
      'Shows how likely fleets like those in the survey would be to choose each truck under the conditions you set. Useful for comparing scenarios, not for predicting future sales.',
    truckColumn: 'Truck',
    shareColumn: 'Share',
  },

  limitations: {
    title: 'Limitations and interpretation',
    items: [
      "Stated choices involve no monetary or other real-world consequences, and the model's constants are not calibrated to actual purchases. Predicted choice probabilities should therefore not be interpreted as vehicle sales, market shares or other real-world outcomes.",
      (n: number) =>
        `The model is estimated from 648 choices made by ${n} drayage trucking companies surveyed in 2023–2024. Results may differ for a different sample, or for a survey period with different market and policy conditions.`,
      'The overall zero-emission vehicle transition in the truck sector depends not only on truck choices but also on fleet size and replacement decisions, financing and leasing options, vehicle availability, and federal and state policies.',
      'The multinomial logit model presented in this dashboard assumes linear effects and no taste differences between fleets beyond the fleet-size and company-size effects it includes.',
      'Predictions in shaded slider zones extrapolate beyond the tested attribute levels, and some estimated coefficients are not statistically significant (marked "Weak evidence").',
    ],
    more: 'For more on how to interpret these results, see the ',
  },
} as const;

/** Truck names on screen (design §3, §7). */
export const truckLabels: Record<TruckId, string> = {
  bet: 'Battery-electric',
  hfcet: 'Hydrogen',
  cngt: 'CNG',
  dt: 'Diesel',
};
