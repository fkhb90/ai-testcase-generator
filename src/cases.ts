import { ApiOperation, TestCase } from './types';

function label(op: ApiOperation): string {
    return op.operationId ?? `${op.method.toUpperCase()} ${op.path}`;
}

/**
 * Derive a set of test cases for a single operation.
 *
 * The strategy is deliberately conservative and explainable (it is a skeleton
 * generator, not an oracle):
 *   - one positive case: a valid request should return 2xx
 *   - one negative case per required parameter: omitting it should return 4xx
 *   - one negative case for a missing required body
 *
 * Each case carries an expected status *range* rather than an exact code,
 * because the spec often documents several 2xx/4xx codes and the generated test
 * is a starting point the developer refines.
 */
export function deriveCases(op: ApiOperation): TestCase[] {
    const name = label(op);
    const cases: TestCase[] = [];

    cases.push({
        name: `${name} returns success for a valid request`,
        kind: 'positive',
        description: 'Send a well-formed request with all required inputs.',
        expectStatusMin: 200,
        expectStatusMax: 299,
    });

    for (const param of op.parameters) {
        if (!param.required) continue;
        cases.push({
            name: `${name} rejects a request missing required ${param.location} parameter "${param.name}"`,
            kind: 'negative',
            description: `Omit the required ${param.location} parameter "${param.name}".`,
            expectStatusMin: 400,
            expectStatusMax: 499,
        });
    }

    if (op.requestBodyRequired) {
        cases.push({
            name: `${name} rejects a request with a missing body`,
            kind: 'negative',
            description: 'Send the request without the required request body.',
            expectStatusMin: 400,
            expectStatusMax: 499,
        });
    }

    return cases;
}
