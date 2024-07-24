interface Window {
  REQUEST_STATE: Promise<Response>[];
  watchRequest?: (request: Promise<Response>) => void;
}
