// Turns the visitor's fleet answers into the 0/1 variables the choice model
// uses (SPEC §6, 04b).
import type { UtilitySet } from '../data/types.ts';

/** What the visitor picks in the "fleet profile" controls. */
export interface FleetProfile {
  /** Small = 20 trucks or fewer. */
  fleetSize: 'small' | 'large';
  /** Annual revenue. Only matters for small fleets: a large fleet is always a large company. */
  revenue: 'under_15m' | '15m_plus';
  /** Fuels used today: diesel only (non_ngv), or diesel and natural gas (ngv). */
  segment: FleetSegment;
  betAdopter: boolean;
  hfcetAdopter: boolean;
}

export type FleetSegment = Exclude<UtilitySet['segment'], 'all'>;

/** The model's fleet variables, each 0 or 1. */
export interface FleetVariables {
  small_fleet: number;
  large_fleet: number;
  small_org: number;
  large_org: number;
  bet_adopter: number;
  hfcet_adopter: number;
}

/** Company size is derived, not chosen: small only when the fleet is small AND
 *  revenue is under $15M (SPEC §6). */
export function fleetVariables(profile: FleetProfile): FleetVariables {
  const smallFleet = profile.fleetSize === 'small' ? 1 : 0;
  const smallOrg = smallFleet === 1 && profile.revenue === 'under_15m' ? 1 : 0;
  return {
    small_fleet: smallFleet,
    large_fleet: 1 - smallFleet,
    small_org: smallOrg,
    large_org: 1 - smallOrg,
    bet_adopter: profile.betAdopter ? 1 : 0,
    hfcet_adopter: profile.hfcetAdopter ? 1 : 0,
  };
}
