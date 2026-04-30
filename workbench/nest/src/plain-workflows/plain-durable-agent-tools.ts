import { DurableAgent } from '@workflow/ai/agent';
import { mockSequenceModel } from '@workflow/ai/test';
import { getWritable } from 'workflow';

import {
  type PlainWeatherInput,
  PlainWeatherLookupService,
  PlainWeatherToolFactory,
} from '../plain-durable-tool.factory.js';

async function getWeatherViaTopLevelStep({
  city,
}: PlainWeatherInput): Promise<string> {
  'use step';

  return new PlainWeatherLookupService().getWeather(city);
}

export async function nestedPlainToolAgentWorkflow(city = 'London') {
  'use workflow';

  const weatherToolFactory = new PlainWeatherToolFactory(
    new PlainWeatherLookupService()
  );
  const result = await runWeatherAgent(
    city,
    weatherToolFactory.createNestedStepTool()
  );

  return {
    variant: 'nested-plain-tool-execute-step',
    toolResults: result.toolResults,
    text: result.steps.at(-1)?.text,
  };
}

export async function topLevelStepPlainToolAgentWorkflow(city = 'London') {
  'use workflow';

  const weatherToolFactory = new PlainWeatherToolFactory(
    new PlainWeatherLookupService()
  );
  const result = await runWeatherAgent(
    city,
    weatherToolFactory.createTopLevelStepTool(getWeatherViaTopLevelStep)
  );

  return {
    variant: 'top-level-step-tool-execute',
    toolResults: result.toolResults,
    text: result.steps.at(-1)?.text,
  };
}

async function runWeatherAgent(
  city: string,
  weatherTool: ReturnType<PlainWeatherToolFactory['createNestedStepTool']>
) {
  const agent = new DurableAgent({
    model: mockSequenceModel([
      {
        type: 'tool-call',
        toolName: 'weather',
        input: JSON.stringify({ city }),
      },
      { type: 'text', text: `Checked weather for ${city}.` },
    ]),
    tools: {
      weather: weatherTool,
    },
    instructions: 'Use the weather tool.',
  });

  return agent.stream({
    messages: [{ role: 'user', content: `What is the weather in ${city}?` }],
    writable: getWritable(),
  });
}
