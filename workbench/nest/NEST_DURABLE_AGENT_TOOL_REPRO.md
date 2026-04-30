# Nest DurableAgent Tool Repro

This workbench isolates two related DurableAgent + Nest tool factory issues.

## Decorated Nest Factory

`src/workflows/nest-durable-agent-tools.ts` is symlinked from `workbench/example/workflows/nest-durable-agent-tools.ts`.
It imports `workbench/nest/src/nest-durable-tool.factory.ts`, whose factory class is decorated with `@Injectable()`.

Run:

```sh
node --input-type=module -e "import { NestLocalBuilder } from './packages/nest/dist/index.js'; const builder = new NestLocalBuilder({ workingDir: '/Users/gabriel.schmitt/Projects/vercel-workflow/workbench/nest', dirs: ['src'], moduleType: 'es6' }); await builder.build();"
```

Observed failure:

```txt
You are attempting to use "@nestjs/common" which depends on Node.js modules.
workbench/nest/src/nest-durable-tool.factory.ts:11:1:
  11 │ @Injectable()
     │  ~~~~~~~~~~
```

This fails before runtime because importing a decorated Nest provider into the workflow graph pulls `@nestjs/common` into the workflow bundle.

## Plain Class Nested Execute

`src/plain-workflows/plain-durable-agent-tools.ts` uses the same factory shape without Nest decorators.

Run:

```sh
rm -rf workbench/nest/.nestjs/plain-workflow
node --input-type=module -e "import { NestLocalBuilder } from './packages/nest/dist/index.js'; const builder = new NestLocalBuilder({ workingDir: '/Users/gabriel.schmitt/Projects/vercel-workflow/workbench/nest', dirs: ['src/plain-workflows'], outDir: '/Users/gabriel.schmitt/Projects/vercel-workflow/workbench/nest/.nestjs/plain-workflow', moduleType: 'es6' }); await builder.build();"
rg -n "weatherLookupService|_anonymousStep0|getWeatherViaTopLevelStep" workbench/nest/.nestjs/plain-workflow/steps.mjs workbench/nest/.nestjs/plain-workflow/workflows.mjs
```

Observed generated step:

```js
var _anonymousStep0 = async ({ city }) =>
  (void 0).weatherLookupService.getWeather(city);
```

The control workflow that passes a top-level `getWeatherViaTopLevelStep` function is registered correctly as `step//./src/plain-workflows/plain-durable-agent-tools//getWeatherViaTopLevelStep`.
