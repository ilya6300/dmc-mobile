import {useEffect} from 'react';
import apiRequest from '../api/api.request';
import state_debug from '../state/state_debug';
import {tasksGreen} from '../../../style/var_style';

export const TestComponent = () => {
  const gettp = async () => {
    const templateProduct = await apiRequest.getGtin('03665585002190');
    state_debug.addRowDebugAction(
      'Шаблон из продукции',
      templateProduct.template_id,
      tasksGreen,
    );

    if (
      templateProduct.template_id === null ||
      templateProduct.template_id === undefined
    ) {
      state_debug.addRowDebugAction('Шаблон из продукции', '', tasksGreen);
      const templateDimensionsID = this.structure_list_aggregation.find(
        d => Number(d.level) === Number(this.aggregationCollection.level),
      );
      let templateDimensions;
      if (
        templateDimensionsID &&
        templateDimensionsID.template.template !== ''
      ) {
        templateDimensions = templateDimensionsID.template.template;
        if (templateDimensions !== '') {
          template = templateDimensionsID.template.template;
        }
      } else {
        const regIdLbEditor = /labeleditor_/;
        if (regIdLbEditor.test(lineID.template.template)) {
          state_debug.addRowDebugAction(
            'Шаблон новой версии',
            lineID.template.template,
            tasksGreen,
          );
          const regID = lineID.template.template.match(/\d*$/);
          const stringCodeTemplate = await apiRequest.getCodeTemplate(
            Number(regID),
            printer,
            lang_printer,
          );
          template = stringCodeTemplate;
        } else {
          template = lineID.template.template;
          state_debug.addRowDebugAction(
            'Шаблон с линии',
            lineID.template.template,
            tasksGreen,
          );
        }
      }
      // Проверка на шаблон версии редактора этикеток labeleditor_
    } else {
      const resTemplate = await apiRequest.getPrintTemplates(
        templateProduct.template_id,
      );
      state_debug.addRowDebugAction(
        'Шаблон из продукции',
        JSON.stringify(resTemplate),
        tasksGreen,
      );
    }
  };
  useEffect(() => {
    gettp();
  }, []);
};
