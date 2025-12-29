import { PATH_TO_FILE_CDN } from '@/utils/path';
import { Reqi } from '@pksep/reqi';

const imageApi = new Reqi(PATH_TO_FILE_CDN, {
  credentials: 'include'
});

imageApi.request.use(request => {
  console.log(window.location);

  return request;
});

export default imageApi;
