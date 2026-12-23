import { describe, expect, it } from 'vitest';
import { radioIndexAfterKey } from './radio-navigation';

describe('radioIndexAfterKey', () => {
  it('moves with the arrows and wraps at both ends', () => {
    expect(radioIndexAfterKey('ArrowRight', 0, 3)).toBe(1);
    expect(radioIndexAfterKey('ArrowDown', 2, 3)).toBe(0);
    expect(radioIndexAfterKey('ArrowLeft', 0, 3)).toBe(2);
    expect(radioIndexAfterKey('ArrowUp', 1, 3)).toBe(0);
  });

  it('jumps to the ends with Home and End', () => {
    expect(radioIndexAfterKey('Home', 2, 3)).toBe(0);
    expect(radioIndexAfterKey('End', 0, 3)).toBe(2);
  });

  it('leaves other keys and empty groups alone', () => {
    expect(radioIndexAfterKey('Tab', 0, 3)).toBeUndefined();
    expect(radioIndexAfterKey('ArrowRight', 0, 0)).toBeUndefined();
  });
});
