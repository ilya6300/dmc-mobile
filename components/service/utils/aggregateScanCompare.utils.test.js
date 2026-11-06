import {
  aggregateScanMatchesPrinted,
  formatScannedAggregatePayload,
} from './aggregateScanCompare.utils';

describe('aggregateScanCompare.utils', () => {
  const GS = '\u001d';
  const printed = `01076655850021961126110510${GS}210001`;

  it('does not append literal null when tail is sentinel', () => {
    const payload = {
      dm: `01076655850021961126110510${GS}210001`,
      tail: 'null',
      all_dm: 'null',
    };
    expect(formatScannedAggregatePayload(payload)).toBe(
      `01076655850021961126110510${GS}210001`,
    );
    expect(aggregateScanMatchesPrinted(payload, printed)).toBe(true);
  });

  it('joins dm and tail when tail is present', () => {
    const payload = {
      dm: '01076655850021961126110510',
      tail: `${GS}210001`,
    };
    expect(formatScannedAggregatePayload(payload)).toBe(printed);
    expect(aggregateScanMatchesPrinted(payload, printed)).toBe(true);
  });

  it('prefers all_dm when set', () => {
    const payload = {
      dm: 'short',
      tail: 'null',
      all_dm: printed,
    };
    expect(aggregateScanMatchesPrinted(payload, printed)).toBe(true);
  });
});
