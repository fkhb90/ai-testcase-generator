import { describe, it, expect } from 'vitest';
import { parseSpec, extractOperations } from '../src/openapi';
import { deriveCases } from '../src/cases';
import { PETSTORE_YAML } from './fixtures';

const ops = extractOperations(parseSpec(PETSTORE_YAML));
const byId = (id: string) => ops.find((o) => o.operationId === id)!;

describe('deriveCases', () => {
    it('produces only a positive case when there are no required inputs', () => {
        const cases = deriveCases(byId('listPets'));
        expect(cases).toHaveLength(1);
        expect(cases[0].kind).toBe('positive');
        expect(cases[0]).toMatchObject({ expectStatusMin: 200, expectStatusMax: 299 });
    });

    it('adds a negative case per required parameter', () => {
        const cases = deriveCases(byId('getPet'));
        expect(cases).toHaveLength(2);
        const negative = cases.find((c) => c.kind === 'negative')!;
        expect(negative.name).toContain('petId');
        expect(negative).toMatchObject({ expectStatusMin: 400, expectStatusMax: 499 });
    });

    it('adds a negative case for a missing required body', () => {
        const cases = deriveCases(byId('createPet'));
        expect(cases.some((c) => c.kind === 'negative' && c.name.includes('missing body'))).toBe(true);
    });
});
