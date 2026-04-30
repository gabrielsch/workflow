import { Injectable } from '@nestjs/common';
import { tool } from 'ai';
import z from 'zod/v4';

export interface WeatherInput {
  city: string;
}

export type WeatherToolExecute = (input: WeatherInput) => Promise<string>;

@Injectable()
export class WeatherLookupService {
  async getWeather(city: string): Promise<string> {
    return `Weather in ${city}: sunny from Nest WeatherLookupService`;
  }
}

@Injectable()
export class WeatherToolFactory {
  constructor(private readonly weatherLookupService: WeatherLookupService) {}

  createNestedStepTool() {
    return tool({
      description: 'Get weather from a Nest-provided service',
      inputSchema: z.object({ city: z.string() }),
      execute: async ({ city }) => {
        'use step';

        return this.weatherLookupService.getWeather(city);
      },
    });
  }

  createTopLevelStepTool(execute: WeatherToolExecute) {
    return tool({
      description: 'Get weather from a top-level workflow step',
      inputSchema: z.object({ city: z.string() }),
      execute,
    });
  }
}
