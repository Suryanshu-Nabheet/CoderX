import { useEffect, useState, useCallback } from 'react';
import { Switch } from '~/components/ui/Switch';
import { useSettings } from '~/lib/hooks/useSettings';
import { URL_CONFIGURABLE_PROVIDERS } from '~/lib/stores/settings';
import type { IProviderConfig } from '~/types/model';
import { logStore } from '~/lib/stores/logs';
import { classNames } from '~/utils/classNames';
import { toast } from 'react-toastify';
import { providerBaseUrlEnvKeys } from '~/utils/constants';
import { TbCloudComputing } from 'react-icons/tb';
import { Info, Link2 } from 'lucide-react';

// Add type for provider names to ensure type safety
type ProviderName =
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

const PROVIDER_LOGOS: Partial<Record<ProviderName, string>> = {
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
  xAI: '/icons/xAI.svg',
};

const PROVIDER_DISPLAY_NAMES: Partial<Record<ProviderName, string>> = {
  AmazonBedrock: 'Amazon Bedrock',
  Deepseek: 'DeepSeek',
  Github: 'GitHub',
  HuggingFace: 'Hugging Face',
  Moonshot: 'Moonshot AI',
  Together: 'Together AI',
};

// Update PROVIDER_DESCRIPTIONS to use the same type
const PROVIDER_DESCRIPTIONS: Partial<Record<ProviderName, string>> = {
  Anthropic: 'Access Claude and other Anthropic models',
  Github: 'Use OpenAI models hosted through GitHub infrastructure',
  OpenAI: 'Use GPT-4, GPT-3.5, and other OpenAI models',
};

const CloudProvidersTab = () => {
  const settings = useSettings();
  const [editingProvider, setEditingProvider] = useState<string | null>(null);
  const [filteredProviders, setFilteredProviders] = useState<IProviderConfig[]>([]);
  const [categoryEnabled, setCategoryEnabled] = useState<boolean>(false);

  // Load and filter providers
  useEffect(() => {
    const newFilteredProviders = Object.entries(settings.providers || {})
      .filter(([key]) => !['Ollama', 'LMStudio', 'OpenAILike'].includes(key))
      .map(([key, value]) => ({
        name: key,
        settings: value.settings,
        staticModels: value.staticModels || [],
        getDynamicModels: value.getDynamicModels,
        getApiKeyLink: value.getApiKeyLink,
        labelForGetApiKey: value.labelForGetApiKey,
        icon: value.icon,
      }));

    const sorted = newFilteredProviders.sort((a, b) => a.name.localeCompare(b.name));
    setFilteredProviders(sorted);

    // Update category enabled state
    const allEnabled = newFilteredProviders.every((p) => p.settings.enabled);
    setCategoryEnabled(allEnabled);
  }, [settings.providers]);

  const handleToggleCategory = useCallback(
    (enabled: boolean) => {
      // Update all providers
      filteredProviders.forEach((provider) => {
        settings.updateProviderSettings(provider.name, { ...provider.settings, enabled });
      });

      setCategoryEnabled(enabled);
      toast.success(enabled ? 'All cloud providers enabled' : 'All cloud providers disabled');
    },
    [filteredProviders, settings],
  );

  const handleToggleProvider = useCallback(
    (provider: IProviderConfig, enabled: boolean) => {
      // Update the provider settings in the store
      settings.updateProviderSettings(provider.name, { ...provider.settings, enabled });

      if (enabled) {
        logStore.logProvider(`Provider ${provider.name} enabled`, { provider: provider.name });
        toast.success(`${provider.name} enabled`);
      } else {
        logStore.logProvider(`Provider ${provider.name} disabled`, { provider: provider.name });
        toast.success(`${provider.name} disabled`);
      }
    },
    [settings],
  );

  const handleUpdateBaseUrl = useCallback(
    (provider: IProviderConfig, baseUrl: string) => {
      const newBaseUrl: string | undefined = baseUrl.trim() || undefined;

      // Update the provider settings in the store
      settings.updateProviderSettings(provider.name, { ...provider.settings, baseUrl: newBaseUrl });

      logStore.logProvider(`Base URL updated for ${provider.name}`, {
        provider: provider.name,
        baseUrl: newBaseUrl,
      });
      toast.success(`${provider.name} base URL updated`);
      setEditingProvider(null);
    },
    [settings],
  );

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-1">
          <div className="flex items-center gap-2">
            <div
              className={classNames(
                'w-8 h-8 flex items-center justify-center rounded-lg',
                'bg-coderx-elements-background-depth-3',
                'text-blue-500',
              )}
            >
              <TbCloudComputing className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-md font-medium text-coderx-elements-textPrimary">Cloud Providers</h4>
              <p className="text-sm text-coderx-elements-textSecondary">
                Connect to cloud-based AI models and services
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-coderx-elements-textSecondary">Enable All Cloud</span>
            <Switch checked={categoryEnabled} onCheckedChange={handleToggleCategory} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredProviders.map((provider) => {
            const providerName = provider.name as ProviderName;
            const providerLabel = PROVIDER_DISPLAY_NAMES[providerName] || provider.name;
            const providerLogo = PROVIDER_LOGOS[providerName];

            return (
              <div
                key={provider.name}
                className={classNames(
                  'flex flex-col rounded-lg border border-coderx-elements-borderColor',
                  'bg-coderx-elements-background-depth-2 text-coderx-elements-textPrimary',
                )}
              >
                <div className="flex items-start gap-2 p-3 sm:gap-3 sm:p-4">
                  {providerLogo ? (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white p-1 sm:h-10 sm:w-10 sm:p-2">
                      <img src={providerLogo} alt={`${providerLabel} logo`} className="h-full w-full object-contain" />
                    </div>
                  ) : (
                    <div className="h-8 w-8 shrink-0 sm:h-10 sm:w-10" aria-hidden="true" />
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2 sm:gap-4">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-medium text-coderx-elements-textPrimary">{providerLabel}</h4>
                          {URL_CONFIGURABLE_PROVIDERS.includes(provider.name) && (
                            <span className="rounded-full bg-blue-500/10 px-2 py-0.5 text-[11px] font-medium text-blue-500">
                              Configurable
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-coderx-elements-textSecondary mt-0.5">
                          {PROVIDER_DESCRIPTIONS[providerName] ||
                            (URL_CONFIGURABLE_PROVIDERS.includes(provider.name)
                              ? 'Configure custom endpoint for this provider'
                              : 'Standard AI provider integration')}
                        </p>
                      </div>
                      <Switch
                        checked={provider.settings.enabled}
                        onCheckedChange={(checked) => handleToggleProvider(provider, checked)}
                        aria-label={`Toggle ${providerLabel}`}
                        className="shrink-0"
                      />
                    </div>

                    {provider.settings.enabled && URL_CONFIGURABLE_PROVIDERS.includes(provider.name) && (
                      <div>
                        <div className="flex items-center gap-2 mt-4">
                          {editingProvider === provider.name ? (
                            <input
                              type="text"
                              defaultValue={provider.settings.baseUrl}
                              placeholder={`Enter ${provider.name} base URL`}
                              className={classNames(
                                'flex-1 px-3 py-1.5 rounded-lg text-sm',
                                'bg-coderx-elements-background-depth-3 border border-coderx-elements-borderColor',
                                'text-coderx-elements-textPrimary placeholder-coderx-elements-textTertiary',
                                'focus:outline-none focus:ring-2 focus:ring-blue-500/30',
                              )}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  handleUpdateBaseUrl(provider, e.currentTarget.value);
                                } else if (e.key === 'Escape') {
                                  setEditingProvider(null);
                                }
                              }}
                              onBlur={(e) => handleUpdateBaseUrl(provider, e.target.value)}
                              autoFocus
                            />
                          ) : (
                            <div
                              className="flex-1 px-3 py-1.5 rounded-lg text-sm cursor-pointer group/url"
                              onClick={() => setEditingProvider(provider.name)}
                            >
                              <div className="flex items-center gap-2 text-coderx-elements-textSecondary">
                                <Link2 className="h-3.5 w-3.5" />
                                <span>{provider.settings.baseUrl || 'Click to set base URL'}</span>
                              </div>
                            </div>
                          )}
                        </div>

                        {providerBaseUrlEnvKeys[provider.name]?.baseUrlKey && (
                          <div className="mt-2 text-xs text-green-500">
                            <div className="flex items-center gap-1">
                              <Info className="h-3.5 w-3.5" />
                              <span>Environment URL set in .env file</span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CloudProvidersTab;
