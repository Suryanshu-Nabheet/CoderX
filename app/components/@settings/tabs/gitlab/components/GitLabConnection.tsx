import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { classNames } from '~/utils/classNames';
import { Button } from '~/components/ui/Button';
import { useGitLabConnection } from '~/lib/hooks';

interface ConnectionTestResult {
  status: 'success' | 'error' | 'testing';
  message: string;
  timestamp?: number;
}

interface GitLabConnectionProps {
  connectionTest: ConnectionTestResult | null;
  onTestConnection: () => void;
}

export default function GitLabConnection({ connectionTest, onTestConnection }: GitLabConnectionProps) {
  const { isConnected, isConnecting, connection, error, connect, disconnect } = useGitLabConnection();

  const [token, setToken] = useState('');
  const [gitlabUrl, setGitlabUrl] = useState('https://gitlab.com');

  const handleConnect = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!token.trim()) {
      return;
    }

    try {
      await connect(token, gitlabUrl);
      setToken(''); // Clear token on successful connection
    } catch {
      // Error handling is done in the hook
    }
  };

  const handleDisconnect = () => {
    disconnect();
    toast.success('Disconnected from GitLab');
  };

  return (
    <motion.div
      className="bg-coderx-elements-background-depth-2 border border-coderx-elements-borderColor rounded-lg"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <div className="space-y-5 p-4 sm:space-y-6 sm:p-6">
        <div className="flex min-w-0 items-center gap-2">
          <div className="h-5 w-5 shrink-0 text-orange-600">
            <svg viewBox="0 0 24 24" className="h-5 w-5">
              <path
                fill="currentColor"
                d="M22.65 14.39L12 22.13 1.35 14.39a.84.84 0 0 1-.3-.94l1.22-3.78 2.44-7.51A.42.42 0 0 1 4.82 2a.43.43 0 0 1 .58 0 .42.42 0 0 1 .11.18l2.44 7.49h8.1l2.44-7.51A.42.42 0 0 1 18.6 2a.43.43 0 0 1 .58 0 .42.42 0 0 1 .11.18l2.44 7.51L23 13.45a.84.84 0 0 1-.35.94z"
              />
            </svg>
          </div>
          <h3 className="text-base font-medium text-coderx-elements-textPrimary">GitLab Connection</h3>
        </div>

        {!isConnected && (
          <div className="rounded-lg bg-coderx-elements-background-depth-1 p-3 text-xs text-coderx-elements-textSecondary">
            <p className="mb-1 break-words leading-relaxed [overflow-wrap:anywhere]">
              <span
                aria-hidden="true"
                className="i-ph:lightbulb mr-1 inline-block h-3.5 w-3.5 align-text-bottom text-coderx-elements-icon-success"
              />
              <span className="font-medium">Tip:</span> You can also set the{' '}
              <code className="rounded bg-coderx-elements-background-depth-2 px-1 py-0.5 [overflow-wrap:anywhere]">
                VITE_
                <wbr />
                GITLAB_
                <wbr />
                ACCESS_
                <wbr />
                TOKEN
              </code>{' '}
              environment variable to connect automatically.
            </p>
            <p className="break-words leading-relaxed [overflow-wrap:anywhere]">
              For self-hosted GitLab instances, also set{' '}
              <code className="rounded bg-coderx-elements-background-depth-2 px-1 py-0.5 [overflow-wrap:anywhere]">
                VITE_
                <wbr />
                GITLAB_
                <wbr />
                URL=
                <wbr />
                https://your-gitlab-instance.com
              </code>
            </p>
          </div>
        )}

        <form onSubmit={handleConnect} className="space-y-5">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label htmlFor="gitlab-url" className="mb-2 block text-sm text-coderx-elements-textSecondary">
                GitLab URL
              </label>
              <input
                id="gitlab-url"
                type="url"
                value={gitlabUrl}
                onChange={(e) => setGitlabUrl(e.target.value)}
                disabled={isConnecting || isConnected}
                required
                placeholder="https://gitlab.com"
                className={classNames(
                  'w-full px-3 py-2 rounded-lg text-sm',
                  'bg-coderx-elements-background-depth-1',
                  'border border-coderx-elements-borderColor',
                  'text-coderx-elements-textPrimary placeholder-coderx-elements-textTertiary',
                  'focus:outline-none focus:ring-1 focus:ring-coderx-elements-borderColorActive',
                  'disabled:opacity-50',
                )}
              />
            </div>

            <div>
              <label htmlFor="gitlab-access-token" className="mb-2 block text-sm text-coderx-elements-textSecondary">
                Access Token
              </label>
              <input
                id="gitlab-access-token"
                type="password"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                disabled={isConnecting || isConnected}
                required
                placeholder="Enter your GitLab token"
                className={classNames(
                  'w-full px-3 py-2 rounded-lg text-sm',
                  'bg-coderx-elements-background-depth-1',
                  'border border-coderx-elements-borderColor',
                  'text-coderx-elements-textPrimary placeholder-coderx-elements-textTertiary',
                  'focus:outline-none focus:ring-1 focus:ring-coderx-elements-borderColorActive',
                  'disabled:opacity-50',
                )}
              />
              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-coderx-elements-textSecondary">
                <a
                  href={`${gitlabUrl}/-/user_settings/personal_access_tokens`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-coderx-elements-borderColorActive inline-flex items-center gap-1"
                >
                  Get your token
                  <div className="i-ph:arrow-square-out w-4 h-4" />
                </a>
                <span aria-hidden="true">•</span>
                <span className="min-w-0 [overflow-wrap:anywhere]">Required scopes: api, read_repository</span>
              </div>
            </div>
          </div>

          {error && (
            <div className="p-4 rounded-lg bg-red-50 border border-red-200 dark:bg-red-900/20 dark:border-red-700">
              <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
            </div>
          )}

          <div className="flex flex-col gap-3 border-t border-coderx-elements-borderColor pt-4 sm:flex-row sm:items-center sm:justify-end">
            {!isConnected ? (
              <button
                type="submit"
                disabled={isConnecting || !token.trim()}
                className={classNames(
                  'min-h-11 w-full justify-center px-4 py-2 rounded-lg text-sm flex items-center gap-2 sm:w-auto',
                  'bg-[#FC6D26] text-white',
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
                    onClick={handleDisconnect}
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
                    Connected to GitLab
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    onClick={() =>
                      window.open(
                        `${connection?.gitlabUrl || 'https://gitlab.com'}/dashboard`,
                        '_blank',
                        'noopener,noreferrer',
                      )
                    }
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
