import { revisionObject } from '@/utils/enum';

export class GetRevisionHistoryDto {
  page: number;
  searchString: string;
  typeObject: string = revisionObject.none;
}
