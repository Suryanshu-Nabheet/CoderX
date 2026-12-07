export type ProviderName =
  | 'AmazonBedrock'
  | 'Anthropic'
  | 'Cohere'
  | 'Deepseek'
  | 'Github'
  | 'Google'
  | 'Groq'
  | 'HuggingFace'
  | 'Hyperbolic'
  | 'Mistral'
  | 'Moonshot'
  | 'OpenAI'
  | 'OpenRouter'
  | 'Perplexity'
  | 'Together'
  | 'xAI';

export const PROVIDER_LOGOS: Partial<Record<ProviderName, string>> = {
  AmazonBedrock: '/icons/AmazonBedrock.svg',
  Anthropic: '/icons/Anthropic.svg',
  Cohere: '/icons/Cohere.svg',
  Deepseek: '/icons/Deepseek.svg',
  Github: '/icons/GitHub.svg',
  Google: '/icons/Google.svg',
  Groq: '/icons/Groq.svg',
  HuggingFace: '/icons/HuggingFace.svg',
  Hyperbolic: '/icons/Hyperbolic.svg',
  Mistral: '/icons/Mistral.svg',
  Moonshot: '/icons/Moonshot.svg',
  OpenAI: '/icons/OpenAI.svg',
  OpenRouter: '/icons/OpenRouter.svg',
  Perplexity: '/icons/Perplexity.svg',
  Together: '/icons/Together.png',
  xAI: '/icons/xAI.webp',
};
