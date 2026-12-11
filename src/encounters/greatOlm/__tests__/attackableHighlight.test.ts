import { describe, expect, it } from 'vitest';
import { isGreatOlmSnapshot } from '../../../core/encounters/snapshot';
import { SimulationEngine } from '../../../core/SimulationEngine';
import { OLM_HEAD_ACTOR_ID, OLM_LEFT_CLAW_ACTOR_ID, OLM_RIGHT_CLAW_ACTOR_ID } from '../../../npcs/olm/constants';
import type { NpcSnapshot } from '../../../types/simulation';
import {
  OLM_ATTACKABLE_HIGHLIGHT_COLOR,
  OLM_UNATTACKABLE_HIGHLIGHT_COLOR,
  olmAttackablePart,
  olmPartHighlightColor,
} from '../attackableHighlight';
import { OLM_HIGHLIGHT_ATTACKABLE_KEY, OLM_SIDE_KEY, OLM_START_INTERLUDE_KEY, OLM_START_PHASE_KEY } from '../controls';
import { GreatOlmEncounter } from '../GreatOlmEncounter';
import type { GreatOlmPublicState } from '../snapshot';
import { OLM_P1_ATTACKABLE_TICK } from './olmTestHelpers';

function startP1(mechanics: Record<string, unknown> = {}) {
  const engine = new SimulationEngine({ encounter: new GreatOlmEncounter(1) });
  engine.setMechanicsConfig({
    [OLM_SIDE_KEY]: 'east',
    [OLM_START_PHASE_KEY]: '1',
    [OLM_START_INTERLUDE_KEY]: false,
    ...mechanics,
  });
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
  it('names every part once the P1 opening rise lets it be hit, and none before', () => {
    const { state, olm } = startP1();
    for (const id of [OLM_HEAD_ACTOR_ID, OLM_LEFT_CLAW_ACTOR_ID, OLM_RIGHT_CLAW_ACTOR_ID]) {
      expect(olmAttackablePart(olm, npc(state.npcs, id), OLM_P1_ATTACKABLE_TICK - 1)).toBeUndefined();
    }
    expect(olmAttackablePart(olm, npc(state.npcs, OLM_HEAD_ACTOR_ID), OLM_P1_ATTACKABLE_TICK)).toBe('head');
    expect(olmAttackablePart(olm, npc(state.npcs, OLM_LEFT_CLAW_ACTOR_ID), OLM_P1_ATTACKABLE_TICK)).toBe('leftClaw');
    expect(olmAttackablePart(olm, npc(state.npcs, OLM_RIGHT_CLAW_ACTOR_ID), OLM_P1_ATTACKABLE_TICK)).toBe('rightClaw');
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
    expect(olmAttackablePart({ ...olm, transitionTicks: 3 }, head, OLM_P1_ATTACKABLE_TICK)).toBeUndefined();
    expect(olmAttackablePart({ ...olm, isComplete: true }, head, OLM_P1_ATTACKABLE_TICK)).toBeUndefined();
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
    expect(olmAttackablePart(next, npc(state.npcs, OLM_LEFT_CLAW_ACTOR_ID), OLM_P1_ATTACKABLE_TICK)).toBe(expected);
  });

  it('leaves a crippled right claw and a hidden or fallen head plain', () => {
    const { state, olm } = startP1();
    const right = npc(state.npcs, OLM_RIGHT_CLAW_ACTOR_ID);
    const head = npc(state.npcs, OLM_HEAD_ACTOR_ID);
    expect(
      olmAttackablePart({ ...olm, rightClaw: { ...olm.rightClaw, state: 'crippled' } }, right, OLM_P1_ATTACKABLE_TICK),
    ).toBeUndefined();
    for (const headState of ['hidden', 'fallen'] as const) {
      expect(
        olmAttackablePart({ ...olm, head: { ...olm.head, state: headState } }, head, OLM_P1_ATTACKABLE_TICK),
      ).toBeUndefined();
    }
  });

  it('leaves a dead part plain', () => {
    const { state, olm } = startP1();
    const dead = { ...npc(state.npcs, OLM_RIGHT_CLAW_ACTOR_ID), alive: false };
    expect(olmAttackablePart(olm, dead, OLM_P1_ATTACKABLE_TICK)).toBeUndefined();
  });
});

describe('olmPartHighlightColor', () => {
  it('is red while a shown part rises and yellow once it can be hit', () => {
    const { state, olm } = startP1();
    const head = npc(state.npcs, OLM_HEAD_ACTOR_ID);
    expect(olmPartHighlightColor(olm, head, OLM_P1_ATTACKABLE_TICK - 1)).toBe(OLM_UNATTACKABLE_HIGHLIGHT_COLOR);
    expect(olmPartHighlightColor(olm, head, OLM_P1_ATTACKABLE_TICK)).toBe(OLM_ATTACKABLE_HIGHLIGHT_COLOR);
  });

  it.each([
    ['clenched', OLM_UNATTACKABLE_HIGHLIGHT_COLOR],
    ['crippled', OLM_UNATTACKABLE_HIGHLIGHT_COLOR],
    ['hidden', undefined],
    ['defeated', undefined],
  ] as const)('a %s left claw is %s', (clawState, expected) => {
    const { state, olm } = startP1();
    const next: GreatOlmPublicState = { ...olm, leftClaw: { ...olm.leftClaw, state: clawState } };
    expect(olmPartHighlightColor(next, npc(state.npcs, OLM_LEFT_CLAW_ACTOR_ID), OLM_P1_ATTACKABLE_TICK)).toBe(expected);
  });

  it('leaves a fallen head, a dead part and a won fight unmarked', () => {
    const { state, olm } = startP1();
    const head = npc(state.npcs, OLM_HEAD_ACTOR_ID);
    expect(
      olmPartHighlightColor({ ...olm, head: { ...olm.head, state: 'fallen' } }, head, OLM_P1_ATTACKABLE_TICK),
    ).toBeUndefined();
    expect(olmPartHighlightColor(olm, { ...head, alive: false }, OLM_P1_ATTACKABLE_TICK)).toBeUndefined();
    expect(olmPartHighlightColor({ ...olm, isComplete: true }, head, OLM_P1_ATTACKABLE_TICK)).toBeUndefined();
  });
});

describe('Attackable Highlight option', () => {
  it('is on by default and follows its toggle', () => {
    expect(startP1().visuals.highlightAttackableParts).toBe(true);
    expect(startP1({ [OLM_HIGHLIGHT_ATTACKABLE_KEY]: false }).visuals.highlightAttackableParts).toBe(false);
  });
});
