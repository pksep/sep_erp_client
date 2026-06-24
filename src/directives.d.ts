import vNumberColored from '@/utils/directives/v-number-colored';

declare module 'vue' {
  interface GlobalDirectives {
    vNumberColored: typeof vNumberColored;
  }
}
export {};
