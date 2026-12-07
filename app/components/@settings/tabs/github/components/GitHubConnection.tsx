import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '~/components/ui/Button';
import { classNames } from '~/utils/classNames';
import { useGitHubConnection } from '~/lib/hooks';

interface ConnectionTestResult {
  status: 'success' | 'error' | 'testing';
  message: string;
  timestamp?: number;
}

interface GitHubConnectionProps {
  connectionTest: ConnectionTestResult | null;
  onTestConnection: () => void;
}

export function GitHubConnection({ connectionTest, onTestConnection }: GitHubConnectionProps) {
  const { isConnected, isLoading, isConnecting, connect, disconnect, error } = useGitHubConnection();

  const [token, setToken] = React.useState('');
  const [tokenType, setTokenType] = React.useState<'classic' | 'fine-grained'>('classic');

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('handleConnect called with token:', token ? 'token provided' : 'no token', 'tokenType:', tokenType);

    if (!token.trim()) {
      console.log('No token provided, returning early');
      return;
    }

    try {
      console.log('Calling connect function...');
      await connect(token, tokenType);
      console.log('Connect function completed successfully');
      setToken(''); // Clear token on successful connection
    } catch (error) {
      console.log('Connect function failed:', error);

      // Error handling is done in the hook
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="flex items-center gap-2">
          <div className="i-ph:spinner-gap-bold animate-spin w-4 h-4" />
          <span className="text-coderx-elements-textSecondary">Loading connection...</span>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="bg-coderx-elements-background dark:bg-coderx-elements-background border border-coderx-elements-borderColor dark:border-coderx-elements-borderColor rounded-lg"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <div className="p-4 space-y-5 sm:p-6 sm:space-y-6">
        {!isConnected && (
          <div className="text-xs text-coderx-elements-textSecondary bg-coderx-elements-background-depth-1 dark:bg-coderx-elements-background-depth-1 p-3 rounded-lg mb-4">
            <p className="mb-1 flex items-start gap-1.5">
              <span
                aria-hidden="true"
                className="i-ph:lightbulb mt-0.5 h-3.5 w-3.5 shrink-0 text-coderx-elements-icon-success dark:text-coderx-elements-icon-success"
              />
              <span className="min-w-0 flex-1">
                <span className="font-medium">Tip:</span> You can also set the{' '}
                <code className="break-words rounded bg-coderx-elements-background-depth-2 px-1 py-0.5 dark:bg-coderx-elements-background-depth-2">
                  VITE_
                  <wbr />
                  GITHUB_
                  <wbr />
                  ACCESS_
                  <wbr />
                  TOKEN
                </code>{' '}
                environment variable to connect automatically.
              </span>
            </p>
            <p>
              For fine-grained tokens, also set{' '}
              <code className="break-words rounded bg-coderx-elements-background-depth-2 px-1 py-0.5 dark:bg-coderx-elements-background-depth-2">
                VITE_
                <wbr />
                GITHUB_
                <wbr />
                TOKEN_
                <wbr />
                TYPE=
                <wbr />
                fine-grained
              </code>
            </p>
          </div>
        )}

        <form onSubmit={handleConnect} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <div>
              <label
                htmlFor="github-token-type"
                className="mb-2 block text-sm text-coderx-elements-textSecondary dark:text-coderx-elements-textSecondary"
              >
                Token Type
              </label>
              <select
                id="github-token-type"
                value={tokenType}
                onChange={(e) => setTokenType(e.target.value as 'classic' | 'fine-grained')}
                disabled={isConnecting || isConnected}
                className={classNames(
                  'w-full px-3 py-2 rounded-lg text-sm',
                  'bg-coderx-elements-background-depth-1 dark:bg-coderx-elements-background-depth-1',
                  'border border-coderx-elements-borderColor dark:border-coderx-elements-borderColor',
                  'text-coderx-elements-textPrimary dark:text-coderx-elements-textPrimary',
                  'focus:outline-none focus:ring-1 focus:ring-coderx-elements-item-contentAccent dark:focus:ring-coderx-elements-item-contentAccent',
                  'disabled:opacity-50',
                )}
              >
                <option value="classic">Classic token</option>
                <option value="fine-grained">Fine-grained Token</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="github-access-token"
                className="mb-2 block text-sm text-coderx-elements-textSecondary dark:text-coderx-elements-textSecondary"
              >
                {tokenType === 'classic' ? 'Personal Access Token' : 'Fine-grained Token'}
              </label>
              <input
                id="github-access-token"
                type="password"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                disabled={isConnecting || isConnected}
                placeholder="Enter your GitHub token"
                className={classNames(
                  'w-full px-3 py-2 rounded-lg text-sm',
                  'bg-coderx-elements-background-depth-1',
                  'border border-[#E5E5E5] dark:border-[#333333]',
                  'text-coderx-elements-textPrimary placeholder-coderx-elements-textTertiary',
                  'focus:outline-none focus:ring-1 focus:ring-coderx-elements-borderColorActive',
                  'disabled:opacity-50',
                )}
              />
              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-coderx-elements-textSecondary">
                <a
                  href={`https://github.com/settings/tokens${tokenType === 'fine-grained' ? '/beta' : '/new'}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-coderx-elements-borderColorActive inline-flex items-center gap-1"
                >
                  Get your token
                  <div className="i-ph:arrow-square-out w-4 h-4" />
                </a>
                <span aria-hidden="true">•</span>
                <span className="min-w-0">
                  Required scopes:{' '}
                  {tokenType === 'classic' ? 'repo, read:org, read:user' : 'Repository access, Organization access'}
                </span>
              </div>
            </div>
          </div>

          {error && (
            <div className="p-4 rounded-lg bg-red-50 border border-red-200 dark:bg-red-900/20 dark:border-red-700">
              <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {!isConnected ? (
              <button
                type="submit"
                disabled={isConnecting || !token.trim()}
                className={classNames(
                  'flex min-h-11 w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm sm:w-auto',
                  'bg-[#303030] text-white',
                  'disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200',
                  'transform active:scale-95',
                )}
              >
                {isConnecting ? (
                  <>
                    <div className="i-ph:spinner-gap animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <div className="i-ph:plug-charging w-4 h-4" />
                    Connect
                  </>
                )}
              </button>
            ) : (
              <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                  <button
                    onClick={disconnect}
                    type="button"
                    className={classNames(
                      'px-4 py-2 rounded-lg text-sm flex items-center gap-2',
                      'bg-red-500 text-white',
                      '',
                    )}
                  >
                    <div className="i-ph:plug w-4 h-4" />
                    Disconnect
                  </button>
                  <span className="text-sm text-coderx-elements-textSecondary flex items-center gap-1">
                    <div className="i-ph:check-circle w-4 h-4 text-green-500" />
                    Connected to GitHub
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="outline"
                    onClick={() => window.open('https://github.com/dashboard', '_blank', 'noopener,noreferrer')}
                    className="flex items-center gap-2 transition-colors"
                  >
                    <div className="i-ph:layout w-4 h-4" />
                    Dashboard
                  </Button>
                  <Button
                    onClick={onTestConnection}
                    disabled={connectionTest?.status === 'testing'}
                    variant="outline"
                    className="flex items-center gap-2 transition-colors"
                  >
                    {connectionTest?.status === 'testing' ? (
                      <>
                        <div className="i-ph:spinner-gap w-4 h-4 animate-spin" />
                        Testing...
                      </>
                    ) : (
                      <>
                        <div className="i-ph:plug-charging w-4 h-4" />
                        Test Connection
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </form>
      </div>
    </motion.div>
  );
}
