import { parse as parseYaml } from 'yaml';
import { ApiOperation, ApiParam, HttpMethod, ParamLocation } from './types';

const METHODS: HttpMethod[] = ['get', 'post', 'put', 'delete', 'patch'];

/**
 * Parse an OpenAPI document from JSON or YAML text. We detect JSON by a leading
 * `{` and fall back to YAML, which covers the way specs appear in the wild
 * (most are YAML, some are JSON) without needing a separate flag.
 */
export function parseSpec(text: string): unknown {
    const trimmed = text.trim();
    if (trimmed.startsWith('{')) return JSON.parse(trimmed);
    return parseYaml(text);
}

/**
 * Resolve a local `$ref` (e.g. `#/components/schemas/Pet`) against the root
 * document. Only same-document refs are supported — external refs return an
 * empty object rather than throwing, so a partially-resolvable spec still
 * produces useful output instead of failing outright.
 */
function createRefResolver(spec: any): (node: any) => any {
    const cache = new Map<string, any>();

    return (node: any): any => {
        if (!node || typeof node !== 'object' || typeof node.$ref !== 'string') {
            return node;
        }

        const ref = node.$ref;
        const cached = cache.get(ref);
        if (cached !== undefined) return cached;

        const segments = ref.replace(/^#\//, '').split('/');
        let current: any = spec;
        for (const segment of segments) {
            current = current?.[segment];
        }

        const resolved = current ?? {};
        cache.set(ref, resolved);
        return resolved;
    };
}

/**
 * Flatten an OpenAPI document into a list of operations. Path-level parameters
 * are merged into each operation (per the spec), `$ref`s are resolved, and path
 * parameters are always treated as required even if the spec omits the flag.
 */
export function extractOperations(spec: unknown): ApiOperation[] {
    const root = spec as any;
    const resolveRef = createRefResolver(root);
    const paths = root?.paths ?? {};
    const operations: ApiOperation[] = [];

    for (const path of Object.keys(paths)) {
        const pathItem = paths[path] ?? {};
        const sharedParams: any[] = Array.isArray(pathItem.parameters) ? pathItem.parameters : [];

        for (const method of METHODS) {
            const op = pathItem[method];
            if (!op) continue;

            const opParams: any[] = Array.isArray(op.parameters) ? op.parameters : [];
            const parameters: ApiParam[] = [...sharedParams, ...opParams]
                .map((p) => resolveRef(p))
                .filter((p) => p && p.name && p.in)
                .map((p) => ({
                    name: String(p.name),
                    location: p.in as ParamLocation,
                    // Path params are mandatory by definition; otherwise honor the flag.
                    required: Boolean(p.required) || p.in === 'path',
                    type: p.schema?.type ?? 'string',
                }));

            const requestBody = resolveRef(op.requestBody);
            const statuses = Object.keys(op.responses ?? {});

            operations.push({
                method,
                path,
                operationId: op.operationId,
                summary: op.summary,
                parameters,
                requestBodyRequired: Boolean(requestBody?.required),
                statuses,
            });
        }
    }

    return operations;
}
