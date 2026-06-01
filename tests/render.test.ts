import { describe, it, expect } from 'vitest';
import { parseSpec, extractOperations } from '../src/openapi';
import { deriveCases } from '../src/cases';
import { renderHeader, renderBlock, renderSuite } from '../src/render';
import { PETSTORE_YAML } from './fixtures';

const ops = extractOperations(parseSpec(PETSTORE_YAML));
const getPet = ops.find((o) => o.operationId === 'getPet')!;

describe('renderHeader', () => {
    it('imports from @playwright/test for the playwright format', () => {
        expect(renderHeader('playwright')).toContain("from '@playwright/test'");
    });

    it('imports from vitest for the vitest format', () => {
        const header = renderHeader('vitest');
        expect(header).toContain("from 'vitest'");
        expect(header).toContain('BASE_URL');
    });
});

describe('renderBlock (playwright)', () => {
    const block = renderBlock(getPet, deriveCases(getPet), 'playwright');

    it('opens a describe block titled with the method and path', () => {
        expect(block).toContain("test.describe('GET /pets/{petId}'");
    });

    it('issues a request using the operation method and path', () => {
        expect(block).toContain('await request.get(`${BASE_URL}/pets/{petId}`)');
    });

    it('asserts the expected status range', () => {
        expect(block).toContain('toBeGreaterThanOrEqual(200)');
        expect(block).toContain('toBeLessThanOrEqual(299)');
    });
});

describe('renderBlock (vitest)', () => {
    it('uses fetch with an uppercased method', () => {
        const block = renderBlock(getPet, deriveCases(getPet), 'vitest');
        expect(block).toContain("await fetch(`${BASE_URL}/pets/{petId}`, { method: 'GET' })");
        expect(block).toContain('it(');
    });
});

describe('renderSuite', () => {
    it('emits the header exactly once and a block per operation', () => {
        const code = renderSuite(
            ops.map((op) => ({ op, cases: deriveCases(op) })),
            'playwright',
        );
        const headerCount = code.split("import { test, expect } from '@playwright/test';").length - 1;
        expect(headerCount).toBe(1);
        expect(code).toContain("test.describe('GET /pets'");
        expect(code).toContain("test.describe('POST /pets'");
        expect(code).toContain("test.describe('GET /pets/{petId}'");
    });
});
