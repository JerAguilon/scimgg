import { isGreatOlmSnapshot } from '../../core/encounters/snapshot';
import type { EncounterInterfaceOverlayProps } from '../presentationModules';
import { OLM_CYCLE_STEP, type OlmCycleStep } from './constants';
import './OlmCycleOverlay.css';

/** The head's 4-tick cycle in the order it runs (`OLM_CYCLE_STEP`), as players abbreviate each step. */
export const OLM_CYCLE_OVERLAY_STEPS: ReadonlyArray<{ readonly step: OlmCycleStep; readonly label: string }> = [
  { step: OLM_CYCLE_STEP.AUTO_1, label: 'St' },
  { step: OLM_CYCLE_STEP.NULL, label: 'Null' },
  { step: OLM_CYCLE_STEP.AUTO_2, label: 'St' },
  { step: OLM_CYCLE_STEP.SPECIAL, label: 'Spec' },
];

const PANEL_WIDTH = 184;
/** Under the boss health bar (top 24, 42 tall), where the Zuk set timer opens too. */
const PANEL_TOP = 74;

/**
 * Attack Cycle Overlay: Great Olm's 4-tick cycle, the step his head performs next highlighted, and
 * the ticks until it counted down over that step. Drawn from the snapshot, so a replay shows it as
 * the run did. A turn on a standard step keeps that step highlighted until the head attacks, 4 ticks
 * later (`OlmCycleOverlayState.step`).
 *
 * Mounted in the encounter interface slot, at the game interface scale, top-center of the part of
 * the view the chrome leaves clear. Display only: it takes no pointer input.
 */
export function OlmCycleOverlay({ snapshot, viewSize, clearArea }: EncounterInterfaceOverlayProps) {
  const overlay = isGreatOlmSnapshot(snapshot) ? snapshot.visuals.cycleOverlay : null;
  if (!overlay) return null;
  const { step: cycleStep, ticksToNextAction } = overlay;

  const panel = (
    <div
      className="olm-cycle"
      data-testid="olm-cycle-overlay"
      role="timer"
      aria-label={`Next Olm action: ${stepLabel(cycleStep)} in ${ticksToNextAction} ticks`}
      style={{ width: PANEL_WIDTH }}
    >
      {OLM_CYCLE_OVERLAY_STEPS.map(({ step, label }) => {
        const active = step === cycleStep;
        return (
          <div key={step} className={`olm-cycle__column${active ? ' is-active' : ''}`} data-olm-cycle-step={step}>
            <span className="olm-cycle__count" data-testid={active ? 'olm-cycle-count' : undefined}>
              {active ? ticksToNextAction : ''}
            </span>
            <span className="olm-cycle__step">{label}</span>
          </div>
        );
      })}
    </div>
  );
  if (!viewSize) return panel;

  const bounds = clearArea?.bounds ?? { x: 0, y: 0, width: viewSize.width, height: viewSize.height };
  return (
    <div style={{ position: 'relative', width: viewSize.width, height: viewSize.height, pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          // Whole pixels, so the text stays on the pixel grid.
          left: Math.round(bounds.x + (bounds.width - PANEL_WIDTH) / 2),
          top: Math.round(bounds.y + Math.min(PANEL_TOP, Math.max(0, bounds.height / 4))),
        }}
      >
        {panel}
      </div>
    </div>
  );
}

function stepLabel(step: OlmCycleStep): string {
  return OLM_CYCLE_OVERLAY_STEPS.find((entry) => entry.step === step)?.label ?? '';
}
