import { DurableAgent } from '@workflow/ai/agent';
import { mockSequenceModel } from '@workflow/ai/test';
import { getWritable } from 'workflow';

import {
  type WeatherInput,
  WeatherLookupService,
  WeatherToolFactory,
} from '../../nest/src/nest-durable-tool.factory.js';

async function getWeatherViaTopLevelStep({
  city,
}: WeatherInput): Promise<string> {
  'use step';

  return new WeatherLookupService().getWeather(city);
}

export async function nestedNestToolAgentWorkflow(city = 'London') {
  'use workflow';

  const weatherToolFactory = new WeatherToolFactory(new WeatherLookupService());
  const result = await runWeatherAgent(
    city,
    weatherToolFactory.createNestedStepTool()
  );

  return {
    variant: 'nested-nest-tool-execute-step',
    toolResults: result.toolResults,
    text: result.steps.at(-1)?.text,
  };
}

export async function topLevelStepToolAgentWorkflow(city = 'London') {
  'use workflow';

  const weatherToolFactory = new WeatherToolFactory(new WeatherLookupService());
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
  weatherTool: ReturnType<WeatherToolFactory['createNestedStepTool']>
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
