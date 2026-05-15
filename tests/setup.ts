import { vi } from 'vitest';

global.useCookie = vi.fn(() => ref('system'));
global.useRequestHeader = vi.fn(() => ref(''));
