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
      date: getReversDate(file.updatedAt).date || '...',
      description: file.description || '',
      styleClass: {
        ban: file.ban,
        ava: file.ava
      },
      ...file
    }));
  };

  const bodyData = makeBodyData(data.filesByParams);

  const setActiveStyleClass = (
    stateData: any[],
    fileId: string | number
  ): any[] => {
    return stateData.map(file => {
      if (file.id === fileId) {
        return {
          ...file,
          styleClass: {
            ...file.styleClass,
            active: true
          }
        };
      } else if (file.id !== fileId) {
        return {
          ...file,
          styleClass: {
            ...file.styleClass,
            active: false
          }
        };
      }
      return file;
    });
  };

  const returnData = {
    searchString: data.searchData,
    body: bodyData
  };

  return {
    returnData,
    setActiveStyleClass
  };
};
