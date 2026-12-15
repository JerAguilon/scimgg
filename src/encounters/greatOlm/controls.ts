import type { EncounterControls } from '../../core/encounters/types';
import { getMonsterHp } from '../../data/monsterData';
import { OLM_HEAD_NPC_ID } from '../../npcs/olm/constants';
import { GREAT_OLM_DEBUG_ACTIONS } from './commands';
import { OLM_ELEMENTS, type OlmElement } from './constants';

export const OLM_START_PHASE_KEY = 'olmStartPhase';
export const OLM_SIDE_KEY = 'olmSide';
export const OLM_HIGHLIGHT_ATTACKABLE_KEY = 'olmHighlightAttackable';
export const OLM_START_INTERLUDE_KEY = 'olmStartInterlude';
export const OLM_CYCLE_OVERLAY_KEY = 'olmCycleOverlay';
export const OLM_ELEMENT_KEY = 'olmElement';

const OLM_ELEMENT_LABELS: Readonly<Record<OlmElement, string>> = { acid: 'Acid', flame: 'Flame', crystal: 'Crystal' };

/** Olm's phases, as the `Start Phase` setup choice and the phase chips name them. */
const OLM_PHASE_CHOICES = [
  { value: '1', label: 'P1', hint: 'Restarts Phase 1 on this wall with both claws up.' },
  { value: '2', label: 'P2', hint: 'Restarts Phase 2 on this wall with both claws up.' },
  { value: '3', label: 'P3', hint: 'Restarts Phase 3 on this wall with both claws up.' },
  { value: 'head', label: 'Head', hint: 'Restarts the Head Phase on this wall with the head at full HP.' },
] as const;

export function buildGreatOlmControls(): EncounterControls {
  const headHp = getMonsterHp(OLM_HEAD_NPC_ID) ?? 800;
  return {
    // The head is full in every phase before the Head Phase (it heals every hit), so the chips name
    // their phase rather than relying on HP.
    bossHpPresets: [
      ...OLM_PHASE_CHOICES.map(({ value, label, hint }) => ({ label, hp: headHp, phase: value, hint })),
      {
        label: 'Head 50%',
        hp: Math.floor(headHp * 0.5),
        phase: 'head',
        hint: 'Restarts the Head Phase on this wall with the head at half HP.',
      },
    ],
    defaultMechanicsConfig: {
      infiniteHealth: false,
      olmAttacks: true,
      olmSpecials: true,
      olmMageHandDead: false,
      olmShowFov: false,
      [OLM_HIGHLIGHT_ATTACKABLE_KEY]: true,
      [OLM_CYCLE_OVERLAY_KEY]: false,
      olmInfiniteClawHp: false,
      [OLM_START_PHASE_KEY]: '1',
      [OLM_SIDE_KEY]: 'east',
      [OLM_START_INTERLUDE_KEY]: true,
      [OLM_ELEMENT_KEY]: 'random',
    },
    mechanicsToggles: [
      {
        key: OLM_START_PHASE_KEY,
        label: 'Start Phase',
        setup: true,
        choices: OLM_PHASE_CHOICES.map(({ value, label }) => ({ value, label })),
      },
      {
        key: OLM_SIDE_KEY,
        label: 'Olm Wall',
        setup: true,
        choices: [
          { value: 'east', label: 'East' },
          { value: 'west', label: 'West' },
          { value: 'random', label: 'Random' },
        ],
      },
      {
        key: OLM_ELEMENT_KEY,
        label: 'Element',
        setup: true,
        choices: [
          { value: 'random', label: 'Random' },
          ...OLM_ELEMENTS.map((element) => ({ value: element, label: OLM_ELEMENT_LABELS[element] })),
        ],
      },
      { key: 'olmAttacks', label: 'Olm Attacks' },
      { key: 'olmSpecials', label: 'Specials & Elements', dependsOn: 'olmAttacks' },
      {
        key: OLM_START_INTERLUDE_KEY,
        label: 'Start Interlude',
        group: 'aid',
        setup: true,
        info: 'A P1, P2 or P3 start leaves the walls empty for 9 to 12 ticks (random) before Olm rises, so you can get into position and his cycle does not always land on the same beat.',
      },
      {
        key: 'olmMageHandDead',
        label: 'Start 4:1 (Mage Dead)',
        group: 'aid',
        setup: true,
        info: 'Starts with the Right Claw defeated so you can drill 4:1 Melee immediately.',
      },
      {
        key: 'olmShowFov',
        label: 'Head FOV Overlay',
        group: 'aid',
        info: 'Highlights the tiles currently inside Great Olm’s head vision cone.',
      },
      {
        key: OLM_HIGHLIGHT_ATTACKABLE_KEY,
        label: 'Attackable Highlight',
        group: 'aid',
        info: 'Outlines the head and claws’ true tiles: red while a part is up but cannot be hit yet (rising, clenched, crippled), yellow once it can.',
      },
      {
        key: OLM_CYCLE_OVERLAY_KEY,
        label: 'Attack Cycle Overlay',
        group: 'aid',
        info: 'Shows Great Olm’s 4-tick cycle (standard, null, standard, special) with the step coming next highlighted and the ticks until it.',
      },
      {
        key: 'olmInfiniteClawHp',
        label: 'Unkillable Hands',
        group: 'aid',
        info: 'Both hands refill to full HP every tick, so they never die. Hits still land and still turn the head.',
      },
    ],
    debugActions: GREAT_OLM_DEBUG_ACTIONS,
  };
}
