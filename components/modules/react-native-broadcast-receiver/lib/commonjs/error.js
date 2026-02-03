"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.LINKING_ERROR = void 0;
var _reactNative = require("react-native");
const LINKING_ERROR = `The package 'react-native-broadcast-receiver' doesn't seem to be linked. Make sure: \n\n` + _reactNative.Platform.select({
  ios: "- You have run 'pod install'\n",
  default: ''
}) + '- You rebuilt the app after installing the package\n' + '- You are not using Expo Go\n';
exports.LINKING_ERROR = LINKING_ERROR;
//# sourceMappingURL=error.js.map