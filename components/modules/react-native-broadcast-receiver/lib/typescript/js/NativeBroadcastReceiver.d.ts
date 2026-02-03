import type { TurboModule } from 'react-native';
export interface Spec extends TurboModule {
    getPhoneID(): Promise<Array<string>>;
    setIntentConfig(args: Array<Array<string>>): Promise<boolean>;
}
declare const _default: Spec | undefined;
export default _default;
//# sourceMappingURL=NativeBroadcastReceiver.d.ts.map