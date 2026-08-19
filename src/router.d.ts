import 'vue-router';
import { TPermissionPolicy } from '@/stores/interfaces/permissions/interface';

declare module 'vue-router' {
  interface RouteMeta {
    title?: string;
    permission?: TPermissionPolicy;
    public?: boolean;
    system?: boolean;
  }
}
