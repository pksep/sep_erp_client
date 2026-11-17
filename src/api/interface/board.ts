export interface IBoardActionResult<T = void> {
  ok: boolean;
  message: string;
  data?: T;
  warnings?: string[];
}
