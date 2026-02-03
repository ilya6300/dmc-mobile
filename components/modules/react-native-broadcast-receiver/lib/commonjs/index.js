"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.BroadcastEvent = void 0;
Object.defineProperty(exports, "BroadcastReceiver", {
  enumerable: true,
  get: function () {
    return _BroadcastReceiver.receiver;
  }
});
exports.ModuleName = exports.DataKey = void 0;
var _BroadcastReceiver = require("./BroadcastReceiver");
var _config = require("./config");
const BroadcastEvent = _config.Constants.BROADCAST_EVENT_NAME;
exports.BroadcastEvent = BroadcastEvent;
const ModuleName = _config.Constants.MODULE_NAME;
exports.ModuleName = ModuleName;
const DataKey = _config.Constants.DATA_PROP;
exports.DataKey = DataKey;
//# sourceMappingURL=index.js.map