import {
  overlayPresentationFromDmInfo,
  PENDING_OVERLAY,
} from './dmInfoOverlayPresentation';
import { error, mastBlue, mastYellow, my_lite_grey, tasksGreen } from '../../style/var_style';

describe('overlayPresentationFromDmInfo', () => {
  it('returns Нет for missing record', () => {
    expect(overlayPresentationFromDmInfo(null)).toEqual({
      color: error,
      label: 'Нет',
    });
    expect(overlayPresentationFromDmInfo({})).toEqual({
      color: error,
      label: 'Нет',
    });
  });

  it('maps status ranges to colors', () => {
    expect(overlayPresentationFromDmInfo({ status: 10 }).color).toBe(
      mastYellow,
    );
    expect(overlayPresentationFromDmInfo({ status: 20 }).label).toBe('ст 20');
    expect(overlayPresentationFromDmInfo({ status: 30 }).color).toBe(
      tasksGreen,
    );
    expect(overlayPresentationFromDmInfo({ status: 40 }).color).toBe(
      tasksGreen,
    );
    expect(overlayPresentationFromDmInfo({ status: 50 }).color).toBe(error);
    expect(overlayPresentationFromDmInfo({ status: 50 }).label).toBe('ст 50');
    expect(
      overlayPresentationFromDmInfo({ status: 60 }, { accentBlue: mastBlue })
        .color,
    ).toBe(mastBlue);
    expect(overlayPresentationFromDmInfo({ status: 80 }).label).toBe('ст 80');
    expect(overlayPresentationFromDmInfo({ status: 55 }).color).toBe(
      my_lite_grey,
    );
    expect(overlayPresentationFromDmInfo({ status: 90 }).color).toBe(mastBlue);
  });

  it('uses neutral label for non-numeric status', () => {
    expect(overlayPresentationFromDmInfo({ status: 'x' }).color).toBe(
      my_lite_grey,
    );
  });
});

describe('PENDING_OVERLAY', () => {
  it('uses grey ellipsis', () => {
    expect(PENDING_OVERLAY).toEqual({ color: my_lite_grey, label: '…' });
  });
});
