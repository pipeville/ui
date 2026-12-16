import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => cleanup());

// jsdom has no layout: give elements the no-op scrollIntoView browsers have.
if (!Element.prototype.scrollIntoView) Element.prototype.scrollIntoView = () => {};
