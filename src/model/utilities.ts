// Utility functions of the joint multinomial logit model (SPEC §6, 04c).
// Every estimate and attribute level is passed in from simulator.json; no
// number from the model is written here.
import type { TruckId } from '../data/types.ts';
import type { FleetVariables } from './fleetProfile.ts';

/** Numbers by name, e.g. estimates {b_pcost: ...} or levels {bet_pcost: 1.5}. */
export type NamedValues = Readonly<Record<string, number>>;

/** Looks a value up by name, and stops if it's missing. A missing value would
 *  otherwise turn every probability into NaN without an error. */
export function valueOf(values: NamedValues, name: string): number {
  const value = Object.hasOwn(values, name) ? values[name] : undefined;
  if (value === undefined || !Number.isFinite(value)) {
    throw new Error(`Choice model: no value for "${name}"`);
  }
  return value;
}

/** Coefficients that depend on the fleet (the interaction terms in 04b). */
function fleetTerms(estimates: NamedValues, fleet: FleetVariables) {
  const b = (name: string) => valueOf(estimates, name);
  return {
    asc_bet_value: b('asc_bet') + b('asc_bet_shift_adopter') * fleet.bet_adopter,
    asc_hfcet_value: b('asc_hfcet') + b('asc_hfcet_shift_adopter') * fleet.hfcet_adopter,
    b_ocost_value:
      b('b_ocost_small_fleet') * fleet.small_fleet + b('b_ocost_large_fleet') * fleet.large_fleet,
    b_offsite_value:
      b('b_offsite_small_org') * fleet.small_org + b('b_offsite_large_org') * fleet.large_org,
  };
}

/** Utility of each truck before any scale parameter (mu) is applied.
 *  04c utility_ids, by truck:
 *  - bet:   V_forced_bet, V_unforced_dsl_bet, V_unforced_ng_bet
 *  - hfcet: V_forced_hfcet, V_unforced_dsl_hfcet, V_unforced_ng_hfcet
 *  - cngt:  V_unforced_ng_cngt
 *  - dt:    V_unforced_dsl_dt, V_unforced_ng_dt */
export function unscaledUtilities(
  estimates: NamedValues,
  levels: NamedValues,
  fleet: FleetVariables,
): Record<TruckId, number> {
  const terms = fleetTerms(estimates, fleet);

  // The part all four trucks share: price, running cost, range, off-site station.
  const shared = (truck: TruckId) =>
    valueOf(estimates, 'b_pcost') * valueOf(levels, `${truck}_pcost`) +
    terms.b_ocost_value * valueOf(levels, `${truck}_ocost`) +
    valueOf(estimates, 'b_range') * valueOf(levels, `${truck}_range`) +
    terms.b_offsite_value * valueOf(levels, `${truck}_offsite_binary`);

  // Only battery-electric and hydrogen trucks have an on-site station cost.
  const onsite = (truck: 'bet' | 'hfcet') =>
    valueOf(estimates, `b_onsite_${truck}`) * valueOf(levels, `${truck}_onsite`);

  return {
    bet: terms.asc_bet_value + shared('bet') + onsite('bet'),
    hfcet: terms.asc_hfcet_value + shared('hfcet') + onsite('hfcet'),
    cngt: valueOf(estimates, 'asc_cngt') + shared('cngt'),
    dt: valueOf(estimates, 'asc_dt') + shared('dt'),
  };
}
