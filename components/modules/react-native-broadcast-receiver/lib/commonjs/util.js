"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.transformConfig = transformConfig;
function transformConfig(config) {
  return config.map(x => [x.action, x.datakey]);
}
//# sourceMappingURL=util.js.map