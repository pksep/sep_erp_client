import vNumberColored from '@/utils/directives/v-number-colored';
import vPermissionDisabled from '@/utils/directives/v-permission-disabled';

declare module 'vue' {
  interface GlobalDirectives {
    vNumberColored: typeof vNumberColored;
    vPermissionDisabled: typeof vPermissionDisabled;
  }
}
export {};
