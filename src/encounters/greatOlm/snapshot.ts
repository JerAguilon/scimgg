import type { OlmCycleStep, OlmHeadDirection, OlmPhase, OlmSide } from './constants';

export interface OlmHeadPartSnapshot {
  readonly state: 'active' | 'hidden' | 'fallen';
  readonly seqId: number;
  readonly seqStartTick: number;
  readonly lastAutoStyle: 'magic' | 'range';
}

export interface OlmLeftClawSnapshot {
  readonly state: 'active' | 'clenched' | 'crippled' | 'defeated' | 'hidden';
  readonly clenchTicks: number;
  readonly crippleTicks: number;
  readonly autoHealTicks: number;
  readonly seqId: number;
  readonly seqStartTick: number;
}

export interface OlmRightClawSnapshot {
  readonly state: 'active' | 'crippled' | 'defeated' | 'hidden';
  readonly crippleTicks: number;
  readonly seqId: number;
  readonly seqStartTick: number;
}

export interface OlmCrystalBurstSnapshot {
  readonly x: number;
  readonly y: number;
  readonly ticksRemaining: number;
  readonly erupted: boolean;
}

export interface OlmLightningBoltSnapshot {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly dy: 1 | -1;
}

export interface OlmPortalSnapshot {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly ticksRemaining: number;
}

export interface OlmFallingCrystalSnapshot {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly ticksRemaining: number;
}

export interface OlmLifeSiphonSnapshot {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly ticksRemaining: number;
}

/**
 * Plain, `structuredClone`-safe snapshot published by {@link GreatOlmEncounter} every tick.
 */
export interface GreatOlmPublicState {
  readonly phase: OlmPhase;
  readonly side: OlmSide;
  readonly headDirection: OlmHeadDirection;
  readonly cycleStep: OlmCycleStep;
  readonly shiftedAuto: boolean;
  readonly specialIndex: number;
  readonly transitionTicks: number;
  /** Start Interlude ticks left before the opening rise. */
  readonly interludeTicks: number;
  readonly risingTicks: number;
  readonly isComplete: boolean;
  readonly head: OlmHeadPartSnapshot;
  readonly leftClaw: OlmLeftClawSnapshot;
  readonly rightClaw: OlmRightClawSnapshot;
  readonly crystalBursts: readonly OlmCrystalBurstSnapshot[];
  readonly lightningBolts: readonly OlmLightningBoltSnapshot[];
  readonly portals: readonly OlmPortalSnapshot[];
  readonly fallingCrystals: readonly OlmFallingCrystalSnapshot[];
  readonly lifeSiphons: readonly OlmLifeSiphonSnapshot[];
  readonly playerFrozenTicks: number;
}

export interface GreatOlmVisuals {
  readonly showFovOverlay: boolean;
  /** Outline each shown part's true tiles, yellow while it can be hit and red while not (`olmPartHighlightColor`). */
  readonly highlightAttackableParts: boolean;
  /**
   * The Attack Cycle Overlay (`OlmCycleOverlay`): null while the option is off, while the head falls
   * between phases, and once the fight is over.
   */
  readonly cycleOverlay: OlmCycleOverlayState | null;
}

export interface OlmCycleOverlayState {
  /**
   * The cycle step the head's next action performs: the state's `cycleStep`, except that a standard
   * attack a turn carried into the next step (`shiftedAuto`) is still shown on its standard step.
   */
  readonly step: OlmCycleStep;
  /** Ticks until that action, 1 meaning the next tick; it counts through a Start Interlude and a rise. */
  readonly ticksToNextAction: number;
}
