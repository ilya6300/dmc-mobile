import state from '../../state/state';
import autoTestStore from '../store/autoTestStore';

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

const SCAN_TIMEOUT_MS = 30000;

class ScannerDriver {
  async waitForScanAllowed(timeoutMs = 30000) {
    const started = Date.now();
    while (Date.now() - started < timeoutMs) {
      if (state.scan_allowed) {
        return true;
      }
      await wait(100);
    }
    return false;
  }

  async waitForHandlerOwner(owner, timeoutMs = 15000) {
    const started = Date.now();
    while (Date.now() - started < timeoutMs) {
      if (autoTestStore.hasScanHandler(owner)) {
        return true;
      }
      await wait(100);
    }
    return false;
  }

  async scan(rawCode, expectedOwner = null) {
    if (expectedOwner) {
      const handlerReady = await this.waitForHandlerOwner(expectedOwner);
      if (!handlerReady) {
        throw new Error(`Scan handler "${expectedOwner}" не зарегистрирован`);
      }
    }

    const ready = await this.waitForScanAllowed();
    if (!ready) {
      throw new Error('Сканирование недоступно: scan_allowed = false');
    }

    const scanPromise = autoTestStore.triggerScan(rawCode, expectedOwner);
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(
        () => reject(new Error('Таймаут ожидания результата сканирования')),
        SCAN_TIMEOUT_MS,
      );
    });

    return Promise.race([scanPromise, timeoutPromise]);
  }
}

export default new ScannerDriver();
