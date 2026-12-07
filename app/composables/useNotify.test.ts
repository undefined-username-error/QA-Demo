import { beforeEach, describe, expect, it } from 'vitest';

describe('useNotify', () => {
  beforeEach(() => clearNuxtState());

  it.each([
    ['success', { color: 'success', timeout: 3000 }],
    ['info', { color: 'info', timeout: 3000 }],
    ['error', { color: 'error', timeout: 5000 }],
  ] as const)('%s adds a message to the queue', (type, options) => {
    const notify = useNotify();
    notify[type]('Hello');

    expect(notify.queue.value).toEqual([{ text: 'Hello', ...options }]);
  });

  it('shares one queue, in order', () => {
    useNotify().success('first');
    useNotify().error('second');

    expect(useNotify().queue.value.map((n) => n.text)).toEqual(['first', 'second']);
  });
});
