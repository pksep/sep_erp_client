import 'vue-router';
import { IPermissionRequirement } from '@/stores/interfaces/permissions/interface';

declare module 'vue-router' {
  interface RouteMeta {
    title?: string;
    permission?: IPermissionRequirement;
    public?: boolean;
    system?: boolean;
  }
}
