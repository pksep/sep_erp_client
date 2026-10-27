/** Данные для получения прямого URL загрузки документа. */
export interface IPresignDocumentPutRequest {
  originalName: string;
  contentType?: string;
  bucketName?: string;
}

/** Сервер возвращает адрес загрузки и публичный адрес файла. */
export interface IPresignedDocumentPutResponse {
  objectName: string;
  putUrl: string;
  uploadUrl?: string;
  publicUrl: string;
}
