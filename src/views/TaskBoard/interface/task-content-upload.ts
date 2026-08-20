export interface ICreateTaskContentUploadPayload {
  fileName: string;
  mimeType: string;
  size: number;
}

export interface ITaskContentUploadTicket {
  presignedUrl: string;
  publicUrl: string;
  objectName: string;
}
