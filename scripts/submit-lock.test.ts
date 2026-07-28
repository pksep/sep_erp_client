import { describe, expect, it } from 'bun:test';
import useSubmitLock from '../src/extensions/actions/use-submit-lock';

describe('useSubmitLock', () => {
  it('ignores a repeated call while the first action is pending', async () => {
    const { isSubmitting, runOnce } = useSubmitLock();
    let calls = 0;
    let finishSubmit: ((value: string) => void) | undefined;
    const submit = (): Promise<string> => {
      calls += 1;

      return new Promise(resolve => {
        finishSubmit = resolve;
      });
    };

    const firstSubmit = runOnce(submit);
    const repeatedSubmit = runOnce(submit);

    expect(isSubmitting.value).toBe(true);
    expect(calls).toBe(1);
    await expect(repeatedSubmit).resolves.toBeUndefined();

    finishSubmit?.('created');

    await expect(firstSubmit).resolves.toBe('created');
    expect(isSubmitting.value).toBe(false);
  });

  it('allows another submission after the previous one completes', async () => {
    const { runOnce } = useSubmitLock();
    let calls = 0;
    const submit = async (): Promise<number> => {
      calls += 1;

      return calls;
    };

    await expect(runOnce(submit)).resolves.toBe(1);
    await expect(runOnce(submit)).resolves.toBe(2);
  });

  it('releases the lock after a failed submission', async () => {
    const { isSubmitting, runOnce } = useSubmitLock();
    let calls = 0;
    const submit = async (): Promise<void> => {
      calls += 1;

      throw new Error('Request failed');
    };

    await expect(runOnce(submit)).rejects.toThrow('Request failed');
    expect(isSubmitting.value).toBe(false);
    await expect(runOnce(submit)).rejects.toThrow('Request failed');
    expect(calls).toBe(2);
  });
});
