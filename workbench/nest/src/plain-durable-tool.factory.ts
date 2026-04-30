import { tool } from 'ai';
import z from 'zod/v4';

export interface PlainWeatherInput {
  city: string;
}

export type PlainWeatherToolExecute = (
  input: PlainWeatherInput
) => Promise<string>;

export class PlainWeatherLookupService {
  async getWeather(city: string): Promise<string> {
    return `Weather in ${city}: sunny from PlainWeatherLookupService`;
  }
}

export class PlainWeatherToolFactory {
  constructor(
    private readonly weatherLookupService: PlainWeatherLookupService
  ) {}

  createNestedStepTool() {
    return tool({
      description: 'Get weather from a plain class service',
      inputSchema: z.object({ city: z.string() }),
      execute: async ({ city }) => {
        'use step';

        return this.weatherLookupService.getWeather(city);
      },
    });
  }

  createTopLevelStepTool(execute: PlainWeatherToolExecute) {
    return tool({
      description: 'Get weather from a top-level workflow step',
      inputSchema: z.object({ city: z.string() }),
      execute,
    });
  }
}
