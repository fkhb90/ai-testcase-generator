// Shared types for the OpenAPI → test-case pipeline.
//
// The pipeline has three pure stages — parse spec → derive cases → render code —
// and these types are the contracts between them. Keeping them small and
// explicit is what lets each stage be unit-tested in isolation.

export type HttpMethod = 'get' | 'post' | 'put' | 'delete' | 'patch';

export type ParamLocation = 'query' | 'path' | 'header';

export interface ApiParam {
    name: string;
    location: ParamLocation;
    required: boolean;
    type: string;
}

export interface ApiOperation {
    method: HttpMethod;
    path: string;
    operationId?: string;
    summary?: string;
    parameters: ApiParam[];
    requestBodyRequired: boolean;
    /** Declared response status codes, as written in the spec. */
    statuses: string[];
}

export type TestKind = 'positive' | 'negative';

export interface TestCase {
    name: string;
    kind: TestKind;
    description: string;
    /** Inclusive expected HTTP status range. */
    expectStatusMin: number;
    expectStatusMax: number;
}

export type OutputFormat = 'playwright' | 'vitest';
