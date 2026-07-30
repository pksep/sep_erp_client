import { IconNameEnum } from 'local-packages/sep-yui/dist';
import { ButtonHTMLAttributes } from 'vue';

export interface IIconButtonProps
  extends /* @vue-ignore */ ButtonHTMLAttributes {
  name?: string | IconNameEnum;
  height?: number | string;
  width?: number | string;
}
