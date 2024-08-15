import { revisionObject } from '@/utils/enum';

export class GetRemainsDto {
  page: number;
  searchString: string;
  typeObject: string = revisionObject.none;
}
