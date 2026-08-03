import { makeAutoObservable } from 'mobx';

class ReportManager {
  constructor() {
    makeAutoObservable(this);
    this.reset();
  }

  steps = [];
  showErrorDetail = false;
  selectedErrorStepId = null;
  _stepId = 0;

  reset() {
    this.steps = [];
    this.showErrorDetail = false;
    this.selectedErrorStepId = null;
    this._stepId = 0;
  }

  startStep(stepName, testCaseId = 'dm-info') {
    const step = {
      id: ++this._stepId,
      testCaseId,
      stepName,
      status: 'pending',
      message: '',
      timestamp: Date.now(),
      durationMs: 0,
      errorDetail: null,
    };
    this.steps = [...this.steps, step];
    return step.id;
  }

  passStep(stepId, message) {
    this._updateStep(stepId, 'pass', message);
  }

  skipStep(stepId, message, detail = null) {
    this._updateStep(stepId, 'skip', message, detail);
  }

  failStep(stepId, message, errorDetail = null) {
    this._updateStep(stepId, 'fail', message, errorDetail);
  }

  _updateStep(stepId, status, message, errorDetail = null) {
    this.steps = this.steps.map(step => {
      if (step.id !== stepId) {
        return step;
      }
      return {
        ...step,
        status,
        message,
        errorDetail,
        durationMs: Date.now() - step.timestamp,
      };
    });
  }

  toggleErrorDetail(stepId) {
    this.selectedErrorStepId = stepId;
    this.showErrorDetail = true;
  }

  backToSummary() {
    this.showErrorDetail = false;
    this.selectedErrorStepId = null;
  }

  get selectedErrorStep() {
    return this.steps.find(step => step.id === this.selectedErrorStepId);
  }
}

export default new ReportManager();
