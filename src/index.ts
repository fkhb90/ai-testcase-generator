/**
 * ai-testcase-generator — public library API.
 *
 * Pipeline: parseSpec → extractOperations → deriveCases → renderSuite.
 * Each stage is a pure function and can be used independently.
 */
export { parseSpec, extractOperations } from './openapi';
export { deriveCases } from './cases';
export { renderHeader, renderBlock, renderSuite } from './render';
export type {
    ApiOperation,
    ApiParam,
    HttpMethod,
    ParamLocation,
    TestCase,
    TestKind,
    OutputFormat,
} from './types';
