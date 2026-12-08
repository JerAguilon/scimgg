import { getEquipmentCombatBaseId } from '../../../data/equipmentCombatFamilies';
import type { FormulaRatio } from '../playerAttackProfiles';

/**
 * Zorya's flow, Zorya's tome's special attack, per /w/Zorya's_tome § Special attack (last modified
 * 1 December 2026): +150% accuracy and +60% damage. A successful hit buffs "the next three attacks
 * from the tome" with the same increases, "attacking every 2 ticks instead of every 3"; a special cast
 * with buffed attacks stored adds up to three more, to at most five, and that cast stacks both
 * increases (+300% and +120%). Two landed specials in a row leave "their next five attacks" buffed.
 * The buffed attacks are kept for 30 seconds, through weapon switches, and each one used restarts the
 * 30 seconds. Teleporting clears them, including an encounter's scripted teleport
 * (`SimulationEngine.teleportPlayer`).
 *
 * A special cast while buffed is itself one of the buffed attacks: it spends one, and comes 2 ticks
 * after the last cast, landed or not. That is the only reading that gives the wiki's five after two
 * landed specials (3 - 1 + 3), and it matches the patterns players report: a landed special then a
 * second landed one is a 3-tick cast and six 2-tick casts; a landed special then a missed one is a
 * 3-tick cast and three 2-tick casts (docs/research/fractured-archive-weapons.md). A missed special
 * while unbuffed changes nothing. A "successful hit" is an accurate roll, as /w/Successful_hit
 * defines it, even one that deals 0.
 */
export const ZORYAS_TOME_ID = 34725;
export const ZORYAS_FLOW_ATTACKS_PER_HIT = 3;
export const ZORYAS_FLOW_MAX_ATTACKS = 5;
/** 30 seconds. */
export const ZORYAS_FLOW_DURATION_TICKS = 50;
export const ZORYAS_FLOW_ATTACK_SPEED = 2;

/** +150% accuracy: the attack roll times 2.5. */
export const ZORYAS_FLOW_ACCURACY: FormulaRatio = { numerator: 5, denominator: 2 };
/** +60% damage: the max hit times 1.6. */
export const ZORYAS_FLOW_DAMAGE: FormulaRatio = { numerator: 8, denominator: 5 };
/** A special cast while buffed adds the two increases: +300% accuracy and +120% damage. */
export const ZORYAS_FLOW_STACKED_ACCURACY: FormulaRatio = { numerator: 4, denominator: 1 };
export const ZORYAS_FLOW_STACKED_DAMAGE: FormulaRatio = { numerator: 11, denominator: 5 };

/** Absent on the player while no buffed attack is stored. */
export interface ZoryasFlowState {
  /** Buffed attacks stored, 1 to {@link ZORYAS_FLOW_MAX_ATTACKS}. */
  readonly attacks: number;
  /** First tick on which the stored attacks are gone. */
  readonly expiresTick: number;
}

export function isZoryasTome(weaponId: number | undefined): boolean {
  return weaponId !== undefined && getEquipmentCombatBaseId(weaponId) === ZORYAS_TOME_ID;
}

/** Whether the tome's next attack is buffed. Expiry is applied by {@link tickZoryasFlowExpiry}. */
export function hasZoryasFlow(state: ZoryasFlowState | undefined): boolean {
  return (state?.attacks ?? 0) > 0;
}

/** `params` at Zorya's flow's 2 ticks while the tome is wielded with buffed attacks stored. */
export function withZoryasFlowSpeed<T extends { readonly attackSpeed: number }>(
  player: { readonly equipment: { readonly weapon?: number | undefined }; readonly zoryasFlow?: ZoryasFlowState },
  params: T,
): T {
  return isZoryasTome(player.equipment.weapon) && hasZoryasFlow(player.zoryasFlow)
    ? { ...params, attackSpeed: ZORYAS_FLOW_ATTACK_SPEED }
    : params;
}

/**
 * The state after an attack made with the tome on `tick`. The caller runs this AFTER the attack's
 * damage has been rolled, so the buff a special earns never boosts that special.
 */
export function afterZoryasTomeAttack(
  state: ZoryasFlowState | undefined,
  tick: number,
  attack: { readonly isSpecialAttack: boolean; readonly successful: boolean },
): ZoryasFlowState | undefined {
  const stored = state?.attacks ?? 0;
  const gained = attack.isSpecialAttack && attack.successful ? ZORYAS_FLOW_ATTACKS_PER_HIT : 0;
  if (stored === 0 && gained === 0) return state;
  const attacks = Math.min(ZORYAS_FLOW_MAX_ATTACKS, Math.max(0, stored - 1) + gained);
  return attacks <= 0 ? undefined : { attacks, expiresTick: tick + ZORYAS_FLOW_DURATION_TICKS };
}

/** Drops the stored attacks once their 30 seconds are up; run before the tick's attacks. */
export function tickZoryasFlowExpiry(state: ZoryasFlowState | undefined, tick: number): ZoryasFlowState | undefined {
  return state === undefined || tick < state.expiresTick ? state : undefined;
}
