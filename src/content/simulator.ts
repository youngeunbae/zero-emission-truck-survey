// On-screen text for the Choice simulator tab. Wording follows docs/design.md §3
// and Appendix A; edit text here, not in components.
import type { TruckId } from '../data/types.ts';

export const simulatorContent = {
  title: 'Truck Choice Simulator',
  intro: {
    about: (n: number) =>
      `This choice simulator is based on a 2023–2024 survey in which ${n} drayage fleet operators of Class 8 heavy-duty trucks participated in the choice experiment, generating 648 choice observations.`,
    // Pieces, because some words are in italics.
    explore:
      "Explore how truck prices, operating costs, driving ranges, and infrastructure availability may influence fleet operators' truck choices. You can compare results across different scenarios under two conditions: ",
    free: 'free choice',
    and: ' and ',
    required: 'zero-emission truck requirement',
    start:
      'To get started, select a fleet profile and configure your scenario. The results will update automatically as you make changes.',
    sourceAuthors: 'Source: Bae et al. (2025). ',
    sourceTitle:
      'Choice Experiment Survey of Drayage Fleet Operator Preferences for Zero-Emission Trucks.',
    sourceVenue: ' 104th Annual Meeting of the Transportation Research Board. ',
  },
  /** Downloaded images only. */
  image: {
    source: 'Source: Bae et al. (2025), Choice Experiment paper.',
    sample: (n: number) =>
      `Based on a 2023–2024 survey in which ${n} drayage fleet operators of Class 8 heavy-duty trucks participated in the choice experiment, generating 648 choice observations.`,
    chargingTime: (time: string, charger: string) =>
      `${time.charAt(0).toUpperCase()}${time.slice(1)} (${charger} charger)`,
    notInSurvey: (mark: string) => `${mark} Not included in survey`,
  },
  paper: {
    name: 'Choice Experiment paper',
    nameInSource: 'Choice Experiment Paper',
    url: 'https://escholarship.org/uc/item/2sf928j3',
  },
  dissertation: {
    name: 'Alternative Fuel Adoption Behavior of Heavy-duty Vehicle Fleets',
    url: 'https://escholarship.org/uc/item/8837p750',
  },

  profile: {
    heading: 'Fleet Profile',
    fleetSize: 'Fleet size',
    small: 'Small (20 trucks or fewer)',
    large: 'Large (more than 20)',
    fleetSizeInfo:
      'In this study, small fleets are defined as those operating 20 or fewer trucks, while large fleets operate more than 20 trucks. This classification follows the definition used by the California Air Resources Board.',
    fleetSizeSource: 'Source: California Air Resources Board. (2022). ',
    fleetSizeSourceTitle:
      'Innovative Small E-Fleet Set-Aside, Appendix F to the FY 2021–22 Implementation Manual.',
    revenue: 'Annual revenue',
    under15m: 'Under $15M',
    over15m: '$15M or more',
    revenueInfo:
      "Annual revenue is used to classify the company's organizational size, an important factor in this choice simulator. A company is classified as a small organization if its fleet operates 20 or fewer trucks and its annual revenue is under $15 million. All other companies are classified as large organizations.",
    naturalGas: 'Currently operating natural gas trucks?',
    naturalGasInfo:
      'Select "Yes" if your fleet currently operates one or more Class 8 natural gas trucks, including compressed natural gas or liquefied natural gas trucks.',
    betAdopter: 'Currently operating battery-electric trucks?',
    betAdopterInfo:
      'Select "Yes" if your fleet currently operates one or more Class 8 battery-electric trucks.',
    hfcetAdopter: 'Currently operating hydrogen fuel cell electric trucks?',
    hfcetAdopterInfo:
      'Select "Yes" if your fleet currently operates one or more Class 8 hydrogen fuel cell electric trucks.',
    yes: 'Yes',
    no: 'No',
  },

  scenarios: {
    heading: 'Scenario Settings',
    buttonsLabel: 'Preset scenarios',
    custom: 'Custom',
    customHint: 'Adjust the attribute levels below.',
    labels: {
      today: "Today's Market",
      enhanced_policy: 'Enhanced Policy Support',
      next_gen_zev: 'Next-Generation ZEVs',
    } as Record<string, string>,
    infoLead: 'Each preset scenario represents a different set of market and policy conditions:',
    info: {
      today: 'Reflects California market conditions as of late 2026.',
      enhanced_policy:
        'Assumes stronger financial incentives for trucks, fuels, and supporting infrastructure.',
      next_gen_zev:
        'Assumes advances in zero-emission vehicle (ZEV) technologies by the 2030s, including lower truck prices, longer driving ranges, and lower fuel costs. It also assumes expanded fueling infrastructure, the growth of fueling-as-a-service networks, and gradually reduced financial incentives.',
    } as Record<string, string>,
    infoEnd:
      'Each scenario is based on relevant references and assumptions. For more details, see the additional explanations at the bottom of this webpage or refer to the ',
  },

  grid: {
    tableLabel: 'Attribute levels by truck',
    attributeColumn: 'Attribute',
    onsiteInfo: {
      lead: 'The following information was provided to fleet operators in the survey:',
      text: 'The total costs for constructing the infrastructure include both the purchase and installation of charging or fueling equipment. Costs vary depending on the scale of the facilities, such as the number and power rating of chargers or the number of filling hoses. Approximate average construction costs used in the survey were:',
      costs: [
        {
          truck: 'Battery-electric trucks:',
          items: [
            '$80,000 per 50 kW charger',
            '$160,000 per 150 kW charger',
            '$250,000 per 350 kW charger',
            '$480,000 per 1 MW charger',
          ],
        },
        {
          truck: 'Hydrogen fuel cell electric trucks:',
          items: ['$2 million per fast-fill hydrogen fueling station'],
        },
      ],
    },
    testedZone: 'Included in survey',
    shadedZone: 'Not included in survey',
    zoneInfo:
      'The shaded area represents attribute levels that were not included in the original survey experiment. Results for these levels are exploratory and may be less reliable than those evaluated in the survey.',
    charger: 'Charger',
    estimated: 'Estimated',
    estimatedInfo:
      'Larger batteries generally require more time to charge, while higher charging rates can reduce charging time. Based on the selected driving range and charger rate, using assumptions about battery capacity, charging time is estimated. See the ',
    estimatedInfoEnd: ' for further details.',
    notApplicable: 'Not applicable',
    spokenZone: (inside: boolean) => (inside ? 'included in survey' : 'not included in survey'),
    /** `short` and `unit` are for screen readers, e.g. "Purchase price", "150% of diesel". */
    rows: {
      pcost: {
        label: 'Purchase price (compared with diesel, after incentives)',
        short: 'Purchase price',
        unit: 'of diesel',
      },
      ocost: {
        label: 'Fuel and maintenance costs (compared with diesel)',
        short: 'Fuel and maintenance costs',
        unit: 'of diesel',
      },
      range: { label: 'Driving range (on a full charge or tank)', short: 'Driving range' },
      offsite_binary: {
        label: 'Off-site charging or fueling station within 20 minutes',
        short: 'Off-site station within 20 minutes',
      },
      onsite: {
        label: 'Share of on-site station costs paid by the fleet (after incentives)',
        short: 'Share of on-site station costs paid by the fleet',
      },
      emission: { label: 'Emissions (compared with diesel)', short: 'Emissions' },
      refuel_time: { label: 'Charging or refueling time', short: 'Charging or refueling time' },
    },
  },

  weakEvidence: {
    tag: 'Weak evidence',
    ocost: (pSmall: string, pLarge: string) =>
      `The survey results do not provide strong statistical evidence that this attribute influences truck choices for either small or large fleets (p = ${pSmall} and ${pLarge}, respectively) though the evidence is somewhat stronger for large fleets.`,
    offsite:
      'The survey results suggest that access to an off-site charging or fueling station within 20 minutes may influence truck choices mainly among small organizations. However, the statistical evidence for this effect is weak.',
    onsiteHfcet:
      'The survey results do not provide clear statistical evidence that this attribute influences the choice of hydrogen trucks.',
  },

  quickResults: {
    title: 'Quick Results',
    link: 'View full results',
  },

  results: {
    heading: 'Estimated Choice Probabilities',
    fileNames: {
      free: 'truck-choice-probability-free',
      required: 'truck-choice-probability-required',
    },
    freeTitleDiesel: 'Free choice: zero-emission or diesel',
    freeTitleGas: 'Free choice: zero-emission, diesel or CNG',
    requiredTitle: 'If a zero-emission truck were required',
    freeShort: 'Free choice',
    requiredShort: 'If a zero-emission truck were required',
    requiredNote:
      'This shows which zero-emission truck fleets would pick if they had to buy one. In reality, if zero-emission trucks were not yet competitive on price or technology, many fleets might respond in other ways, such as delaying truck purchases as long as possible. See the ',
    requiredNoteLink: 'Policy & technologies tab',
    requiredNoteEnd: ' for how fleets planned to respond to the 2024 mandate.',
    caption:
      'The results show the estimated likelihood that fleet operators similar to those surveyed would choose each truck under the specified conditions. They are useful for comparing scenarios and understanding how different factors may influence truck choices, but should not be interpreted as predictions of actual future sales or market shares.',
    truckColumn: 'Truck',
    shareColumn: 'Choice Probability',
  },

  comparison: {
    title: 'Scenario comparison',
    subtitle: 'The three preset scenarios, for the fleet profile selected above.',
    fileName: 'truck-choice-probability-scenarios',
    tableRow: (choice: string, truck: string) => `${choice}: ${truck}`,
  },

  limitations: {
    title: 'Limitations and interpretation',
    heading: 'Limitations and Interpretation',
    items: [
      {
        lead: 'Hypothetical choices:',
        text: 'The stated choices involved no monetary or other real-world consequences, and the model constants were not calibrated to actual purchases. Therefore, predicted choice probabilities should not be interpreted as vehicle sales, market shares, or other real-world outcomes.',
      },
      {
        lead: 'Survey sample:',
        text: (n: number) =>
          `The model is estimated from 648 choices made by ${n} drayage trucking companies surveyed in 2023–2024. Results may differ for other fleet populations or under different market and policy conditions.`,
      },
      {
        lead: 'Other factors influencing the ZEV transition:',
        text: 'The overall transition to zero-emission vehicles (ZEVs) in the trucking sector depends on more than truck preferences. Other important factors include fleet size decisions, vehicle replacement decisions, financing and leasing options, vehicle availability, and federal and state policies.',
      },
      {
        lead: 'Model assumptions:',
        text: 'The multinomial logit model presented in this dashboard assumes linear effects of the attributes and does not account for differences in preferences across fleets beyond the fleet-size and organization-size effects included in the model.',
      },
      {
        lead: 'Extrapolation and statistical uncertainty:',
        text: 'Predictions in shaded slider zones extrapolate beyond the attribute levels tested in the survey and should be interpreted with caution. In addition, some estimated coefficients are not statistically significant and are marked as "Weak evidence."',
      },
    ],
    more: {
      lead: 'Further information:',
      before: 'For additional details, see the ',
      between: ' and the dissertation, ',
    },
  },

  sources: {
    title: 'Scenario settings and sources',
    heading: 'Scenario Settings and Sources',
    note: 'Numbers in brackets refer to the sources below the table.',
    assumption: 'Scenario assumption',
    listHeading: 'Sources',
  },

  // The only place for technical terms (design §7).
  math: {
    button: 'Show the math',
    title: 'Show the Math',
    close: 'Close',
    utilityHeading: 'Utility Functions',
    groups: {
      forced_all: 'If a zero-emission truck were required',
      unforced_non_ngv: 'Free choice: fleets without natural gas trucks',
      unforced_ngv: 'Free choice: fleets with natural gas trucks',
    } as Record<string, string>,
    probabilityHeading: 'Choice Probabilities',
    derivedHeading: 'Terms That Depend on the Fleet Profile',
    variablesHeading: 'Variables and Symbols',
    variables: [
      ['V, P', 'Utility and choice probability of a truck'],
      ['i, j', 'The truck in question, and every truck in the choice'],
      ['asc_, b_, mu_', 'Truck constants, coefficients, and scale of the free choice'],
      ['bet_, hfcet_, cngt_, dt_', 'Battery-electric, hydrogen, CNG and diesel trucks'],
      ['pcost', 'Purchase price (1 = same as diesel)'],
      ['ocost', 'Fuel and maintenance costs (1 = same as diesel)'],
      ['range', 'Driving range (in 100 miles)'],
      ['offsite_binary', 'Off-site station within 20 minutes (1 = yes, 0 = no)'],
      ['onsite', 'Share of on-site station costs paid by the fleet (1 = all)'],
      ['small_fleet, large_fleet', 'Fleet size (1 = yes, 0 = no)'],
      ['small_org, large_org', 'Organization size (1 = yes, 0 = no)'],
      ['bet_adopter, hfcet_adopter', 'Currently operating that truck type (1 = yes, 0 = no)'],
    ],
    tableHeading: 'Joint Model Parameters',
    columns: ['Parameter', 'Estimate', 'Classical t', 'Robust t'],
    fixed: '(fixed)',
    robust:
      'Robust standard errors account for each fleet answering 12 choices; significance markers use robust t.',
    otherModels: {
      before: 'The ',
      after: ' (Table 5) also reports separate models for the required choice and the free choice.',
    },
  },
} as const;

/** Truck names on screen (design §3, §7). */
export const truckLabels: Record<TruckId, string> = {
  bet: 'Battery-electric',
  hfcet: 'Hydrogen',
  cngt: 'CNG',
  dt: 'Diesel',
};
