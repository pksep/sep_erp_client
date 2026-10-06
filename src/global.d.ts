declare module 'vue' {
  interface ComponentCustomProperties {
    $tt: (mainKey: string, subKey: string = '') => string;
  }
}
export {};
