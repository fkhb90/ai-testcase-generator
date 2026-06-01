#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { parseSpec, extractOperations } from './openapi';
import { deriveCases } from './cases';
import { renderSuite } from './render';
import { OutputFormat } from './types';

const VERSION = '0.1.0';

const HELP = `ai-testcase-generator (atg) v${VERSION}

Generate Playwright or Vitest API test skeletons from an OpenAPI spec.
Offline and template-driven — no API key required.

USAGE
  atg <command> [options]

COMMANDS
  list      <spec>            List the operations found in the spec
  generate  <spec>            Generate test skeletons for every operation

OPTIONS
  --format <playwright|vitest>   Output format (default: playwright)
  --out <file>                   Write to a file instead of stdout
  -h, --help                     Show this help
  -v, --version                  Show version

EXAMPLES
  atg list examples/petstore.yaml
  atg generate examples/petstore.yaml --format vitest
  atg generate examples/petstore.yaml --out tests/api.spec.ts
`;

interface Args {
    command?: string;
    positionals: string[];
    format: OutputFormat;
    out?: string;
}

function parseArgs(argv: string[]): Args {
    const args: Args = { positionals: [], format: 'playwright' };
    for (let i = 0; i < argv.length; i++) {
        const token = argv[i];
        if (token === '--format') {
            const value = argv[++i];
            if (value !== 'playwright' && value !== 'vitest') {
                throw new Error(`Invalid --format "${value}" (expected playwright or vitest)`);
            }
            args.format = value;
        } else if (token === '--out') {
            args.out = argv[++i];
        } else if (token === '-h' || token === '--help') {
            args.command = 'help';
        } else if (token === '-v' || token === '--version') {
            args.command = 'version';
        } else if (!args.command) {
            args.command = token;
        } else {
            args.positionals.push(token);
        }
    }
    return args;
}

function loadOperations(specPath: string | undefined) {
    if (!specPath) throw new Error('Missing <spec> argument');
    const spec = parseSpec(readFileSync(specPath, 'utf8'));
    const operations = extractOperations(spec);
    if (operations.length === 0) {
        throw new Error('No operations found in spec (is this a valid OpenAPI document?)');
    }
    return operations;
}

function main(argv: string[]): number {
    const args = parseArgs(argv);

    switch (args.command) {
        case undefined:
        case 'help':
            console.log(HELP);
            return 0;

        case 'version':
            console.log(VERSION);
            return 0;

        case 'list': {
            const operations = loadOperations(args.positionals[0]);
            for (const op of operations) {
                const id = op.operationId ? `  (${op.operationId})` : '';
                console.log(`${op.method.toUpperCase().padEnd(6)} ${op.path}${id}`);
            }
            console.log(`\n${operations.length} operation(s).`);
            return 0;
        }

        case 'generate': {
            const operations = loadOperations(args.positionals[0]);
            const items = operations.map((op) => ({ op, cases: deriveCases(op) }));
            const code = renderSuite(items, args.format);
            const caseCount = items.reduce((sum, i) => sum + i.cases.length, 0);

            if (args.out) {
                writeFileSync(args.out, code, 'utf8');
                console.error(
                    `Wrote ${caseCount} test case(s) across ${operations.length} operation(s) to ${args.out}`,
                );
            } else {
                process.stdout.write(code);
            }
            return 0;
        }

        default:
            console.error(`Unknown command: ${args.command}\n`);
            console.log(HELP);
            return 2;
    }
}

try {
    process.exit(main(process.argv.slice(2)));
} catch (err) {
    console.error(`error: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(2);
}
