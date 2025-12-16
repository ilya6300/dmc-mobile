import { makeAutoObservable } from 'mobx';
import apiRequest from '../api/api.request';
import async_state from './async_state';

class stateTemplates {
  constructor() {
    makeAutoObservable(this);
  }

  list_templates = [];
  list_templates_original = [];
  target_template = null;
  flag_visible_list_templates = false;
  search_name = '';

  setParameters = (name, value) => {
    this[name] = value;
  };

  getListTemplates = async () => {
    const res = await apiRequest.getPrintTemplatesList();
    const printerStateID = res.find(
      p => p.id === JSON.parse(async_state.template_reprinting).id,
    );
    console.log('getListTemplatesfree', res);
    if (!printerStateID) {
      await async_state.getStoreData(
        'template_reprinting',
        JSON.stringify({ name: null }),
      );
      this.setParameters('flag_visible_list_templates', true);
    }
    this.setParameters('list_templates', res);
    this.setParameters('list_templates_original', res);
  };

  searchFilterTemplates = () => {
    if (this.search_name.length > 1) {
      this.list_templates = this.list_templates_original.filter(t =>
        t.name.toLowerCase().includes(this.search_name.toLowerCase()),
      );
    } else {
      this.list_templates = this.list_templates_original;
    }
  };
}
export default new stateTemplates();
