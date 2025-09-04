import { getReversDate } from '@sep-erp-server/zod-shared';

export const useFileTable = (data: {
  searchData: string;
  filesByParams: any;
}): any => {
  const makeBodyData = (files: any[]): any => {
    return files.map((file, index) => ({
      number: index + 1,
      id: file.id,
      type: file.type || '',
      name: file.name || '',
      updatedAt: getReversDate(file.updatedAt).date,
      description: file.description || '',
      styleClass: {
        ban: file.ban,
        ava: file.ava
      }
    }));
  };

  const bodyData = makeBodyData(data.filesByParams);

  return {
    searchString: data.searchData,
    body: bodyData
  };
};
