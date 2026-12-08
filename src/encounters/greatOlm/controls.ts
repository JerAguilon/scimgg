import type { EncounterControls } from '../../core/encounters/types';
import { getMonsterHp } from '../../data/monsterData';
import { OLM_HEAD_NPC_ID } from '../../npcs/olm/constants';
import { GREAT_OLM_DEBUG_ACTIONS } from './commands';

export const OLM_START_PHASE_KEY = 'olmStartPhase';
export const OLM_SIDE_KEY = 'olmSide';
export const OLM_HIGHLIGHT_ATTACKABLE_KEY = 'olmHighlightAttackable';

export function buildGreatOlmControls(): EncounterControls {
  const headHp = getMonsterHp(OLM_HEAD_NPC_ID) ?? 800;
  return {
    bossHpPresets: [
      { label: 'Full', hp: headHp, hint: 'Full Great Olm HP.' },
      { label: '50%', hp: Math.floor(headHp * 0.5), hint: 'Half HP.' },
      { label: '10%', hp: Math.floor(headHp * 0.1), hint: 'Low HP finisher practice.' },
    ],
    defaultMechanicsConfig: {
      infiniteHealth: false,
      olmAttacks: true,
      olmSpecials: true,
      olmMageHandDead: false,
      olmShowFov: false,
      [OLM_HIGHLIGHT_ATTACKABLE_KEY]: true,
      [OLM_START_PHASE_KEY]: '1',
      [OLM_SIDE_KEY]: 'east',
    },
    mechanicsToggles: [
      {
        key: OLM_START_PHASE_KEY,
        label: 'Start Phase',
        setup: true,
        choices: [
          { value: '1', label: 'P1' },
          { value: '2', label: 'P2' },
          { value: '3', label: 'P3' },
          { value: 'head', label: 'Head' },
        ],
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
      { key: 'olmAttacks', label: 'Olm Attacks' },
      { key: 'olmSpecials', label: 'Specials', dependsOn: 'olmAttacks' },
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
        info: 'Highlights the head and claws in yellow while they can be attacked. A part rising, clenched or down is left plain.',
      },
    ],
    debugActions: GREAT_OLM_DEBUG_ACTIONS,
  };
}
