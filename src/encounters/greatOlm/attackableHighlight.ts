import { isNpcTargetable } from '../../core/actors/NpcActor';
import { OLM_HEAD_ACTOR_ID, OLM_LEFT_CLAW_ACTOR_ID, OLM_RIGHT_CLAW_ACTOR_ID } from '../../npcs/olm/constants';
import type { NpcSnapshot } from '../../types/simulation';
import type { GreatOlmPublicState } from './snapshot';

/** A Great Olm part the player can hit right now. */
export type OlmAttackablePart = 'head' | 'leftClaw' | 'rightClaw';

/**
 * A strong yellow, the same as Vardorvis's axe true tiles: far in hue from the teal every boss is
 * pre-tagged in and from the Head FOV overlay's blue, and bright against the dark wall.
 */
export const OLM_ATTACKABLE_HIGHLIGHT_COLOR = '#ffd400';

/**
 * Which part `npc` is, when a hit on it would land this tick, by the same rules as the encounter's
 * `resolvePlayerHitOnOlm`: no part between the last claw's death and the rise (`transitionTicks`) or
 * once the fight is won, none while it is still rising or regaining (`targetableFromTick`, the intro
 * animation), and none that is hidden, fallen, clenched, crippled or defeated. Undefined otherwise.
 * The head counts in every phase: before the head phase a hit on it lands and heals back.
 */
export function olmAttackablePart(
  state: GreatOlmPublicState,
  npc: NpcSnapshot,
  tick: number,
): OlmAttackablePart | undefined {
  if (state.transitionTicks > 0 || state.isComplete) return undefined;
  if (!npc.alive || !isNpcTargetable(npc, tick)) return undefined;
  if (npc.id === OLM_HEAD_ACTOR_ID) return state.head.state === 'active' ? 'head' : undefined;
  if (npc.id === OLM_LEFT_CLAW_ACTOR_ID) return state.leftClaw.state === 'active' ? 'leftClaw' : undefined;
  if (npc.id === OLM_RIGHT_CLAW_ACTOR_ID) return state.rightClaw.state === 'active' ? 'rightClaw' : undefined;
  return undefined;
}
