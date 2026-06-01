import { ApiOperation, OutputFormat, TestCase } from './types';

// Note on string building: the generated code contains backticks and `${...}`
// template syntax. To avoid escaping headaches, every generated line is built
// from single-quoted string literals (where backticks are just characters)
// rather than nested template literals.

function esc(value: string): string {
    return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

/** Shared file header (imports + base URL) for a given format. */
export function renderHeader(format: OutputFormat): string {
    const importLine =
        format === 'playwright'
            ? "import { test, expect } from '@playwright/test';"
            : "import { describe, it, expect } from 'vitest';";
    return [importLine, '', "const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';"].join('\n');
}

/** Render a single operation's describe block. */
export function renderBlock(op: ApiOperation, cases: TestCase[], format: OutputFormat): string {
    const title = `${op.method.toUpperCase()} ${op.path}`;
    const lines: string[] = [];
    const describe = format === 'playwright' ? 'test.describe' : 'describe';
    lines.push(`${describe}('${esc(title)}', () => {`);

    cases.forEach((testCase, index) => {
        if (index > 0) lines.push('');
        lines.push(...renderCase(op, testCase, format));
    });

    lines.push('});');
    return lines.join('\n');
}

function renderCase(op: ApiOperation, testCase: TestCase, format: OutputFormat): string[] {
    const lines: string[] = [];

    if (format === 'playwright') {
        lines.push(`    test('${esc(testCase.name)}', async ({ request }) => {`);
        lines.push(`        // ${testCase.description}`);
        lines.push('        // TODO: fill in path/query params, headers, and body as needed');
        lines.push('        const response = await request.' + op.method + '(`${BASE_URL}' + op.path + '`);');
        lines.push(`        expect(response.status()).toBeGreaterThanOrEqual(${testCase.expectStatusMin});`);
        lines.push(`        expect(response.status()).toBeLessThanOrEqual(${testCase.expectStatusMax});`);
        lines.push('    });');
    } else {
        lines.push(`    it('${esc(testCase.name)}', async () => {`);
        lines.push(`        // ${testCase.description}`);
        lines.push('        // TODO: fill in path/query params, headers, and body as needed');
        lines.push(
            '        const response = await fetch(`${BASE_URL}' +
                op.path +
                "`, { method: '" +
                op.method.toUpperCase() +
                "' });",
        );
        lines.push(`        expect(response.status).toBeGreaterThanOrEqual(${testCase.expectStatusMin});`);
        lines.push(`        expect(response.status).toBeLessThanOrEqual(${testCase.expectStatusMax});`);
        lines.push('    });');
    }

    return lines;
}

/** Render a complete test file for a set of (operation, cases) pairs. */
export function renderSuite(
    items: { op: ApiOperation; cases: TestCase[] }[],
    format: OutputFormat,
): string {
    const blocks = items.map(({ op, cases }) => renderBlock(op, cases, format));
    return [renderHeader(format), '', blocks.join('\n\n'), ''].join('\n');
}
