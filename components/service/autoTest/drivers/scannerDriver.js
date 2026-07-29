import state from '../../state/state';
import state_scan_code from '../../state/state_scan_code';
import autoTestStore from '../store/autoTestStore';

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

class ScannerDriver {
  async waitForScanAllowed(timeoutMs = 10000) {
    const started = Date.now();
    while (Date.now() - started < timeoutMs) {
      if (state.scan_allowed) {
        return true;
      }
      await wait(100);
    }
    return false;
  }

  async scan(rawCode) {
    const ready = await this.waitForScanAllowed();
    if (!ready) {
      throw new Error('Сканирование недоступно: scan_allowed = false');
    }
    return autoTestStore.triggerScan(rawCode);
  }
}

export { state_scan_code };
export default new ScannerDriver();
