import {
  CopilotRuntime,
  OpenAIAdapter,
  copilotRuntimeNextJSAppRouterEndpoint,
} from '@copilotkit/runtime';
import OpenAI from 'openai';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';

const openai = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: 'https://api.deepseek.com/v1',
});

class DeepSeekAdapter extends OpenAIAdapter {
  getLanguageModel() {
    const model = this.model;
    return createOpenAICompatible({
      baseURL: 'https://api.deepseek.com/v1',
      apiKey: process.env.DEEPSEEK_API_KEY!,
      name: 'deepseek',
    })(model);
  }
}

const serviceAdapter = new DeepSeekAdapter({
  openai,
  model: 'deepseek-chat',
});

const runtime = new CopilotRuntime();

export const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
  runtime,
  serviceAdapter,
  endpoint: '/api/copilotkit',
});

export const POST = async (req: Request) => {
  return handleRequest(req);
};
