/**
 * エラーをユーザー向けの文字列に変換する。
 * [object Object] が出ないように、Error・オブジェクト・文字列を安全に扱う。
 */
export function toDisplayMessage(err: unknown, fallback = 'エラーが発生しました'): string {
  if (err == null) return fallback;
  if (typeof err === 'string') return err;
  if (err instanceof Error) return err.message;
  if (typeof err === 'object' && err !== null) {
    const o = err as Record<string, unknown>;
    if (typeof o.message === 'string') return o.message;
    if (typeof o.error === 'string') return o.error;
    if (typeof o.error === 'object' && o.error !== null && typeof (o.error as Record<string, unknown>).message === 'string') {
      return (o.error as Record<string, unknown>).message as string;
    }
    try {
      const s = JSON.stringify(o);
      if (s !== '{}') return s;
    } catch {
      // ignore
    }
  }
  return fallback;
}
