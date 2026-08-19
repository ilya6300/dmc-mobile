import { makeAutoObservable } from 'mobx';
import apiRequest from '../api/api.request';
import async_state from './async_state';
import state from './state';

class stateTemplates {
  constructor() {
    makeAutoObservable(this);
  }

  list_templates = null;
  list_templates_original = [];
  target_template = null;
  flag_visible_list_templates = false;
  search_name = '';
  lang_printer_attach = '';

  setParameters = (name, value) => {
    this[name] = value;
  };

  getListTemplates = async () => {
    try {
      const res = await apiRequest.getPrintTemplatesList();
      if (res === undefined || res.length === 0) {
        this.setParameters('list_templates', []);
        this.setParameters('list_templates_original', []);
        return;
      }

      const printerStateID = res?.find(
        p => p.id === JSON.parse(async_state.template_reprinting).id,
      );

      if (!printerStateID) {
        await async_state.getStoreData(
          'template_reprinting',
          JSON.stringify({ name: null }),
        );
        this.setParameters('flag_visible_list_templates', true);
      } else {
        await this.selectedTemplate(printerStateID);
      }
      this.setParameters('list_templates', res);
      this.setParameters('list_templates_original', res);
    } catch (e) {
      console.error('getListTemplates error', e);
      this.setParameters('list_templates', []);
      this.setParameters('list_templates_original', []);
    }
  };

  selectedTemplate = async t => {
    try {
      let dateTemplate = JSON.parse(async_state.template_reprinting);
      if (t.template.includes('labeleditor_')) {
        const templateID = t.template.replace(/labeleditor_/, '');
        const res = await apiRequest.getCodeTemplate(
          templateID,
          {
            host:
              JSON.parse(async_state.printer_reprinting).ip !== undefined
                ? JSON.parse(async_state.printer_reprinting).ip
                : JSON.parse(async_state.printer_reprinting).host,
            //printer.ip !== undefined ? printer.ip : printer.host
            port: JSON.parse(async_state.printer_reprinting).port,
            type_printer: this.lang_printer_attach,
            number_labels: 1,
            printer_resolution: 300,
          },
          this.lang_printer_attach,
        );

        if (res) {
          dateTemplate = { ...dateTemplate, template: res, name: t.name };
        }
      } else {
        dateTemplate = { ...dateTemplate, template: t.template, name: t.name };
      }
      await async_state.getStoreData(
        'template_reprinting',
        JSON.stringify(dateTemplate),
      );
      return true;
      // setListTemplatesFlag(false);
    } catch (e) {
      console.error('selectedTemplate err', e);
    }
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
