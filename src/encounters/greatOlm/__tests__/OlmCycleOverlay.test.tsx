// @vitest-environment happy-dom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { EncounterInterfaceOverlaySlot } from '../../../components/EncounterInterfaceOverlaySlot';
import type { EncounterSnapshot } from '../../../core/encounters/snapshot';
import { OLM_CYCLE_STEP, type OlmCycleStep } from '../constants';
import { OLM_CYCLE_OVERLAY_KEY } from '../controls';
import { createOlmTestEngine } from './olmTestHelpers';

afterEach(cleanup);

function olmSnapshot(
  overlay: boolean,
  cycleOverlay?: { step: OlmCycleStep; ticksToNextAction: number } | null,
): EncounterSnapshot {
  const snapshot = createOlmTestEngine([35, 44], { [OLM_CYCLE_OVERLAY_KEY]: overlay }).getEncounterSnapshot();
  if (snapshot?.kind !== 'great_olm') throw new Error('Expected great_olm snapshot');
  return cycleOverlay === undefined ? snapshot : { ...snapshot, visuals: { ...snapshot.visuals, cycleOverlay } };
}

function renderSlot(snapshot: EncounterSnapshot) {
  return render(
    <EncounterInterfaceOverlaySlot
      snapshot={snapshot}
      currentTick={0}
      onClick={() => false}
      viewSize={{ width: 800, height: 600 }}
    />,
  );
}

describe('OlmCycleOverlay', () => {
  it('draws nothing while the Attack Cycle Overlay option is off', () => {
    renderSlot(olmSnapshot(false));
    expect(screen.queryByTestId('olm-cycle-overlay')).toBeNull();
  });

  it('lists the cycle in order and counts down over the step that comes next', () => {
    renderSlot(olmSnapshot(true, { step: OLM_CYCLE_STEP.SPECIAL, ticksToNextAction: 3 }));
    const overlay = screen.getByTestId('olm-cycle-overlay');
    const columns = [...overlay.querySelectorAll('[data-olm-cycle-step]')];
    expect(columns.map((column) => column.querySelector('.olm-cycle__step')?.textContent)).toEqual([
      'St',
      'Null',
      'St',
      'Spec',
    ]);
    const active = columns.filter((column) => column.classList.contains('is-active'));
    expect(active.map((column) => column.getAttribute('data-olm-cycle-step'))).toEqual([
      String(OLM_CYCLE_STEP.SPECIAL),
    ]);
    expect(screen.getByTestId('olm-cycle-count').textContent).toBe('3');
    expect(active[0].contains(screen.getByTestId('olm-cycle-count'))).toBe(true);
    expect(overlay.getAttribute('aria-label')).toBe('Next Olm action: Spec in 3 ticks');
  });

  it('hides while the head has no next action', () => {
    renderSlot(olmSnapshot(true, null));
    expect(screen.queryByTestId('olm-cycle-overlay')).toBeNull();
  });

  it('opens with the countdown to the first action of the rise', () => {
    renderSlot(olmSnapshot(true));
    expect(screen.getByTestId('olm-cycle-count').textContent).toBe('7');
  });
});
