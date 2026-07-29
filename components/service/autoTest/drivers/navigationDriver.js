import routing from '../../routing/routing';

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

class NavigationDriver {
  navigateTo(path) {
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
}

export default new NavigationDriver();
