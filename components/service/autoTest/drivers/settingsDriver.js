import async_state from '../../state/async_state';

class SettingsDriver {
  async ensureModeScanToPrintStatus() {
    if (!async_state.mode_scan_to_print_status) {
      await async_state.getStoreData('mode_scan_to_print_status', true);
    }
    return async_state.mode_scan_to_print_status === true;
  }

  async ensureControlPrintAggregationDisabled() {
    if (async_state.control_print_aggregation) {
      await async_state.getStoreData('control_print_aggregation', false);
    }
    return async_state.control_print_aggregation === false;
  }
}

export default new SettingsDriver();
