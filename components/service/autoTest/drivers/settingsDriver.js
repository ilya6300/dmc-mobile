import async_state from '../../state/async_state';

class SettingsDriver {
  async ensureModeScanToPrintStatus() {
    if (!async_state.mode_scan_to_print_status) {
      await async_state.getStoreData('mode_scan_to_print_status', true);
    }
    return async_state.mode_scan_to_print_status === true;
  }
}

export default new SettingsDriver();
