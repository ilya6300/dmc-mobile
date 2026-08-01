import routing from '../../routing/routing';
import autoTestStore from '../store/autoTestStore';

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

class NavigationDriver {
  prepareNavigation() {
    if (__DEV__) {
      autoTestStore.appControls?.closeMenus?.();
    }
  }

  navigateTo(path) {
    this.prepareNavigation();
    routing.navigate(path);
  }

  isActive(path) {
    return routing.pages.some(page => page.path === path && page.active);
  }

  async waitForRoute(path, timeoutMs = 5000) {
    const started = Date.now();
    while (Date.now() - started < timeoutMs) {
      if (this.isActive(path)) {
        return true;
      }
      await wait(100);
    }
    return false;
  }

  async waitForScanHandler(owner = null, timeoutMs = 15000) {
    const started = Date.now();
    while (Date.now() - started < timeoutMs) {
      if (autoTestStore.hasScanHandler(owner)) {
        return true;
      }
      await wait(100);
    }
    return false;
  }
}

export default new NavigationDriver();
