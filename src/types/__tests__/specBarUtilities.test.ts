import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SPEC_BAR_UTILITIES_OPTIONS,
  parseSpecBarUtilitiesOptions,
  specBarHighlightColor,
} from '../specBarUtilities';

const D = DEFAULT_SPEC_BAR_UTILITIES_OPTIONS;

describe('specBarHighlightColor', () => {
  it('ranks click over hover over idle, as the plugin overlay does', () => {
    const all = { ...D, idleBorder: true };
    expect(specBarHighlightColor(all, { armed: true, hovered: true })).toBe(D.clickColor);
    expect(specBarHighlightColor(all, { armed: false, hovered: true })).toBe(D.hoverColor);
    expect(specBarHighlightColor(all, { armed: false, hovered: false })).toBe(D.idleColor);
  });

  it('skips a state whose effect is off', () => {
    expect(specBarHighlightColor({ ...D, clickEffect: false }, { armed: true, hovered: true })).toBe(D.hoverColor);
    expect(specBarHighlightColor({ ...D, hoverEffect: false }, { armed: false, hovered: true })).toBeNull();
    expect(specBarHighlightColor(D, { armed: false, hovered: false })).toBeNull();
  });
});

describe('parseSpecBarUtilitiesOptions', () => {
  it('keeps valid stored values key by key and defaults the rest', () => {
    expect(
      parseSpecBarUtilitiesOptions({ idleBorder: true, hoverEffect: 'no', clickColor: '#00FF00', fillOpacity: 0.5 }),
    ).toEqual({ ...D, idleBorder: true, clickColor: '#00ff00', fillOpacity: 0.5 });
  });

  it('defaults a malformed color, an out-of-range opacity and a non-object', () => {
    expect(parseSpecBarUtilitiesOptions({ hoverColor: 'blue', fillOpacity: 2 })).toEqual(D);
    expect(parseSpecBarUtilitiesOptions('everything')).toEqual(D);
  });
});
