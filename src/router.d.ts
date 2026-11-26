import 'vue-router';
import { TPermissionPolicy } from '@/stores/interfaces/permissions/interface';

declare module 'vue-router' {
  interface RouteMeta {
    title?: string;
    appsInSettings?: boolean;
    permission?: TPermissionPolicy;
    public?: boolean;
    system?: boolean;
  }
}
