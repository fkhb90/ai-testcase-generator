import { describe, it, expect } from 'vitest';
import { parseSpec, extractOperations } from '../src/openapi';
import { PETSTORE_YAML } from './fixtures';

describe('parseSpec', () => {
    it('parses YAML', () => {
        const spec = parseSpec(PETSTORE_YAML) as any;
        expect(spec.openapi).toBe('3.0.3');
        expect(spec.paths['/pets']).toBeDefined();
    });

    it('parses JSON', () => {
        const spec = parseSpec('{"openapi":"3.0.0","paths":{}}') as any;
        expect(spec.openapi).toBe('3.0.0');
    });
});

describe('extractOperations', () => {
    const ops = extractOperations(parseSpec(PETSTORE_YAML));

    it('flattens every method on every path', () => {
        expect(ops).toHaveLength(3);
        expect(ops.map((o) => o.operationId).sort()).toEqual(['createPet', 'getPet', 'listPets']);
    });

    it('marks a path parameter as required even without the flag context', () => {
        const getPet = ops.find((o) => o.operationId === 'getPet')!;
        const petId = getPet.parameters.find((p) => p.name === 'petId')!;
        expect(petId).toMatchObject({ location: 'path', required: true, type: 'string' });
    });

    it('detects a required request body', () => {
        const createPet = ops.find((o) => o.operationId === 'createPet')!;
        expect(createPet.requestBodyRequired).toBe(true);
    });

    it('keeps optional query params optional', () => {
        const listPets = ops.find((o) => o.operationId === 'listPets')!;
        expect(listPets.parameters.find((p) => p.name === 'limit')!.required).toBe(false);
    });
});
