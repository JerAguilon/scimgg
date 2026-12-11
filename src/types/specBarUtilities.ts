/**
 * Spec Bar Utilities plugin, after the plugin-hub plugin of that name (Car-Role/Specbar-Utilities,
 * BSD-2, commit 0db4c38): a colored fill and border over the Combat Options tab's special attack
 * bar while it is armed, while the mouse is over it, and optionally the rest of the time.
 *
 * The plugin predicts the armed state the moment the bar is clicked because the client waits for
 * the server; the simulator's bar already shows a queued toggle at once, so "armed" here is the
 * state the bar shows. Presentation only.
 *
 * Not carried: the color presets, a separate fill and border color per state (one color each here,
 * with one fill opacity), and the 300ms hover hold-off after disarming.
 */
export interface SpecBarUtilitiesOptions {
  readonly hoverEffect: boolean;
  /** While the special attack is armed, a click still waiting on its tick included. */
  readonly clickEffect: boolean;
  /** A border the rest of the time. */
  readonly idleBorder: boolean;
  readonly hideSpecBarText: boolean;
  /** Draws the idle border where the bar sits while the weapon has no special attack. */
  readonly borderWithoutSpecWeapon: boolean;
  /** `#rrggbb`. */
  readonly hoverColor: string;
  readonly clickColor: string;
  readonly idleColor: string;
  /** Alpha of each state's fill, 0 to 1; borders are opaque. */
  readonly fillOpacity: number;
}

/**
 * The plugin's defaults, its border colors standing for each state (DodgerBlue, OrangeRed and gray),
 * and a fill opacity between its hover and click fills (60/255 and 100/255).
 */
export const DEFAULT_SPEC_BAR_UTILITIES_OPTIONS: SpecBarUtilitiesOptions = {
  hoverEffect: true,
  clickEffect: true,
  idleBorder: false,
  hideSpecBarText: false,
  borderWithoutSpecWeapon: false,
  hoverColor: '#1e90ff',
  clickColor: '#ff4500',
  idleColor: '#808080',
  fillOpacity: 0.3,
};

type FlagKey = 'hoverEffect' | 'clickEffect' | 'idleBorder' | 'hideSpecBarText' | 'borderWithoutSpecWeapon';
type ColorKey = 'hoverColor' | 'clickColor' | 'idleColor';

/** Panel order and labels, the plugin's config names in its config order. */
export const SPEC_BAR_UTILITIES_FLAG_LABELS: ReadonlyArray<{ readonly key: FlagKey; readonly label: string }> = [
  { key: 'hoverEffect', label: 'Enable Hover Effect' },
  { key: 'clickEffect', label: 'Enable Click Effect' },
  { key: 'idleBorder', label: 'Enable Idle Border' },
  { key: 'hideSpecBarText', label: 'Hide Spec Bar Text' },
  { key: 'borderWithoutSpecWeapon', label: 'Border Without Spec Weapon' },
];

export const SPEC_BAR_UTILITIES_COLOR_LABELS: ReadonlyArray<{ readonly key: ColorKey; readonly label: string }> = [
  { key: 'hoverColor', label: 'Hover Color' },
  { key: 'clickColor', label: 'Click Color' },
  { key: 'idleColor', label: 'Idle Color' },
];

/** The state the bar is drawn in, click over hover over idle as the plugin's overlay ranks them. */
export function specBarHighlightColor(
  options: SpecBarUtilitiesOptions,
  state: { readonly armed: boolean; readonly hovered: boolean },
): string | null {
  if (options.clickEffect && state.armed) return options.clickColor;
  if (options.hoverEffect && state.hovered) return options.hoverColor;
  if (options.idleBorder) return options.idleColor;
  return null;
}

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

/** A stored value, key by key: anything malformed falls back to its default. */
export function parseSpecBarUtilitiesOptions(value: unknown): SpecBarUtilitiesOptions {
  const source = typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};
  const defaults = DEFAULT_SPEC_BAR_UTILITIES_OPTIONS;
  const flag = (key: FlagKey): boolean => (typeof source[key] === 'boolean' ? (source[key] as boolean) : defaults[key]);
  const color = (key: ColorKey): string => {
    const stored = source[key];
    return typeof stored === 'string' && HEX_COLOR.test(stored) ? stored.toLowerCase() : defaults[key];
  };
  const opacity = source.fillOpacity;
  return {
    hoverEffect: flag('hoverEffect'),
    clickEffect: flag('clickEffect'),
    idleBorder: flag('idleBorder'),
    hideSpecBarText: flag('hideSpecBarText'),
    borderWithoutSpecWeapon: flag('borderWithoutSpecWeapon'),
    hoverColor: color('hoverColor'),
    clickColor: color('clickColor'),
    idleColor: color('idleColor'),
    fillOpacity:
      typeof opacity === 'number' && Number.isFinite(opacity) && opacity >= 0 && opacity <= 1
        ? opacity
        : defaults.fillOpacity,
  };
}
