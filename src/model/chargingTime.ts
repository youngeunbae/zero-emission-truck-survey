// Battery-electric charging time. Shown next to the controls only; it doesn't
// enter the choice model (SPEC §6, "Display-only attributes").

// SPEC §6: battery size in kWh grows with range (a line fitted to the trucks
// in California's HVIP voucher catalog), and a stop charges from 0 to 80%.
const KWH_PER_MILE = 1.82;
const KWH_BASE = 98.97;
const SHARE_CHARGED = 0.8;

/** Exact charging time in hours. `range` is in the model's unit, 100 miles
 *  (2 = 200 miles). */
export function chargingHours(range: number, chargerKw: number): number {
  if (!(range > 0) || !(chargerKw > 0)) {
    throw new RangeError(`Need a positive range and charger power, got ${range} and ${chargerKw}`);
  }
  return ((KWH_PER_MILE * range * 100 + KWH_BASE) / chargerKw) * SHARE_CHARGED;
}

/** Charging time in minutes, rounded for display: to the nearest minute under
 *  1 hour, to the nearest 10 minutes from 1 hour up. */
export function chargingMinutes(range: number, chargerKw: number): number {
  const minutes = chargingHours(range, chargerKw) * 60;
  return minutes < 60 ? Math.round(minutes) : Math.round(minutes / 10) * 10;
}
