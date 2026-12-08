import { describe, expect, it } from 'vitest';
import { isGreatOlmSnapshot } from '../../../core/encounters/snapshot';
import { SimulationEngine } from '../../../core/SimulationEngine';
import { OLM_HEAD_ACTOR_ID, OLM_LEFT_CLAW_ACTOR_ID, OLM_RIGHT_CLAW_ACTOR_ID } from '../../../npcs/olm/constants';
import type { NpcSnapshot } from '../../../types/simulation';
import { olmAttackablePart } from '../attackableHighlight';
import { OLM_HIGHLIGHT_ATTACKABLE_KEY, OLM_SIDE_KEY, OLM_START_PHASE_KEY } from '../controls';
import { GreatOlmEncounter } from '../GreatOlmEncounter';
import type { GreatOlmPublicState } from '../snapshot';

function startP1(mechanics: Record<string, unknown> = {}) {
  const engine = new SimulationEngine({ encounter: new GreatOlmEncounter(1) });
  engine.setMechanicsConfig({ [OLM_SIDE_KEY]: 'east', [OLM_START_PHASE_KEY]: '1', ...mechanics });
  const state = engine.getState();
  if (!isGreatOlmSnapshot(state.encounter)) throw new Error('Expected a Great Olm snapshot');
  return { state, olm: state.encounter.state, visuals: state.encounter.visuals };
}

function npc(npcs: readonly NpcSnapshot[], id: string): NpcSnapshot {
  const found = npcs.find((n) => n.id === id);
  if (!found) throw new Error(`Missing NPC ${id}`);
  return found;
}

describe('olmAttackablePart', () => {
  it('names every part while the fight is on and each can be hit', () => {
    const { state, olm } = startP1();
    expect(olmAttackablePart(olm, npc(state.npcs, OLM_HEAD_ACTOR_ID), state.currentTick)).toBe('head');
    expect(olmAttackablePart(olm, npc(state.npcs, OLM_LEFT_CLAW_ACTOR_ID), state.currentTick)).toBe('leftClaw');
    expect(olmAttackablePart(olm, npc(state.npcs, OLM_RIGHT_CLAW_ACTOR_ID), state.currentTick)).toBe('rightClaw');
  });

  it('leaves a rising or regaining part plain until its targetable tick', () => {
    const { state, olm } = startP1();
    const rising = { ...npc(state.npcs, OLM_LEFT_CLAW_ACTOR_ID), targetableFromTick: 10 };
    expect(olmAttackablePart(olm, rising, 9)).toBeUndefined();
    expect(olmAttackablePart(olm, rising, 10)).toBe('leftClaw');
  });

  it('leaves every part plain between phases and once the fight is won', () => {
    const { state, olm } = startP1();
    const head = npc(state.npcs, OLM_HEAD_ACTOR_ID);
    expect(olmAttackablePart({ ...olm, transitionTicks: 3 }, head, state.currentTick)).toBeUndefined();
    expect(olmAttackablePart({ ...olm, isComplete: true }, head, state.currentTick)).toBeUndefined();
  });

  it.each([
    ['clenched', undefined],
    ['crippled', undefined],
    ['hidden', undefined],
    ['defeated', undefined],
    ['active', 'leftClaw'],
  ] as const)('a %s left claw is %s', (clawState, expected) => {
    const { state, olm } = startP1();
    const next: GreatOlmPublicState = { ...olm, leftClaw: { ...olm.leftClaw, state: clawState } };
    expect(olmAttackablePart(next, npc(state.npcs, OLM_LEFT_CLAW_ACTOR_ID), state.currentTick)).toBe(expected);
  });

  it('leaves a crippled right claw and a hidden or fallen head plain', () => {
    const { state, olm } = startP1();
    const right = npc(state.npcs, OLM_RIGHT_CLAW_ACTOR_ID);
    const head = npc(state.npcs, OLM_HEAD_ACTOR_ID);
    expect(
      olmAttackablePart({ ...olm, rightClaw: { ...olm.rightClaw, state: 'crippled' } }, right, state.currentTick),
    ).toBeUndefined();
    for (const headState of ['hidden', 'fallen'] as const) {
      expect(
        olmAttackablePart({ ...olm, head: { ...olm.head, state: headState } }, head, state.currentTick),
      ).toBeUndefined();
    }
  });

  it('leaves a dead part plain', () => {
    const { state, olm } = startP1();
    const dead = { ...npc(state.npcs, OLM_RIGHT_CLAW_ACTOR_ID), alive: false };
    expect(olmAttackablePart(olm, dead, state.currentTick)).toBeUndefined();
  });
});

describe('Attackable Highlight option', () => {
  it('is on by default and follows its toggle', () => {
    expect(startP1().visuals.highlightAttackableParts).toBe(true);
    expect(startP1({ [OLM_HIGHLIGHT_ATTACKABLE_KEY]: false }).visuals.highlightAttackableParts).toBe(false);
  });
});
