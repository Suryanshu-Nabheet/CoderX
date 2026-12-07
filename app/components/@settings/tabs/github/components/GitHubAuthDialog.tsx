import React, { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { motion } from 'framer-motion';
import { classNames } from '~/utils/classNames';
import { useGitHubConnection } from '~/lib/hooks';

interface GitHubAuthDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function GitHubAuthDialog({ isOpen, onClose, onSuccess }: GitHubAuthDialogProps) {
  const { connect, isConnecting, error } = useGitHubConnection();
  const [token, setToken] = useState('');
  const [tokenType, setTokenType] = useState<'classic' | 'fine-grained'>('classic');

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token.trim()) {
      return;
    }

    try {
      await connect(token, tokenType);
      setToken(''); // Clear token on successful connection
      onSuccess?.();
      onClose();
    } catch {
      // Error handling is done in the hook
    }
  };

  const handleClose = () => {
    setToken('');
    onClose();
  };

  return (
    <Dialog.Root open={isOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-[200]" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-[201] max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto overscroll-contain"
          onEscapeKeyDown={handleClose}
          onPointerDownOutside={handleClose}
        >
          <motion.div
            className="bg-coderx-elements-background border border-coderx-elements-borderColor rounded-lg shadow-lg"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
          >
            <div className="space-y-4 p-4 sm:space-y-6 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <Dialog.Title className="min-w-0 text-lg font-semibold text-coderx-elements-textPrimary">
                  Connect to GitHub
                </Dialog.Title>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close GitHub connection dialog"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-coderx-elements-textSecondary hover:bg-coderx-elements-background-depth-1"
                >
                  <div className="i-ph:x w-4 h-4 text-coderx-elements-textSecondary" />
                </button>
              </div>

              <div className="rounded-lg bg-coderx-elements-background-depth-1 p-3 text-xs leading-relaxed text-coderx-elements-textSecondary">
                <p className="flex items-start gap-1.5">
                  <span
                    aria-hidden="true"
                    className="i-ph:lightbulb mt-0.5 h-3.5 w-3.5 shrink-0 text-coderx-elements-icon-success"
                  />
                  <span className="min-w-0">
                    <span className="font-medium">Tip:</span> You need a GitHub token to deploy repositories.
                  </span>
                </p>
              </div>

              <form onSubmit={handleConnect} className="space-y-4">
                <div>
                  <label
                    htmlFor="github-auth-token-type"
                    className="mb-2 block text-sm text-coderx-elements-textSecondary"
                  >
                    Token Type
                  </label>
                  <select
                    id="github-auth-token-type"
                    value={tokenType}
                    onChange={(e) => setTokenType(e.target.value as 'classic' | 'fine-grained')}
                    disabled={isConnecting}
                    className={classNames(
                      'w-full px-3 py-2 rounded-lg text-sm',
                      'bg-coderx-elements-background-depth-1',
                      'border border-coderx-elements-borderColor',
                      'text-coderx-elements-textPrimary',
                      'focus:outline-none focus:ring-1 focus:ring-coderx-elements-item-contentAccent',
                      'disabled:opacity-50',
                    )}
                  >
                    <option value="classic">Classic token</option>
                    <option value="fine-grained">Fine-grained Token</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="github-auth-token" className="mb-2 block text-sm text-coderx-elements-textSecondary">
                    {tokenType === 'classic' ? 'Personal Access Token' : 'Fine-grained Token'}
                  </label>
                  <input
                    id="github-auth-token"
                    type="password"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    disabled={isConnecting}
                    required
                    placeholder="Enter your GitHub token"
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
                      href={`https://github.com/settings/tokens${tokenType === 'fine-grained' ? '/beta' : '/new'}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-coderx-elements-borderColorActive inline-flex items-center gap-1"
                    >
                      Get your token
                      <div className="i-ph:arrow-square-out w-4 h-4" />
                    </a>
                    <span aria-hidden="true">•</span>
                    <span className="min-w-0 break-words text-xs [overflow-wrap:anywhere]">
                      {tokenType === 'classic'
                        ? 'Required scopes: repo, read:org, read:user'
                        : 'Repository access and organization access'}
                    </span>
                  </div>
                </div>

                {error && (
                  <div className="p-4 rounded-lg bg-red-50 border border-red-200 dark:bg-red-900/20 dark:border-red-700">
                    <p className="break-words text-sm text-red-800 dark:text-red-200 [overflow-wrap:anywhere]">
                      {error}
                    </p>
                  </div>
                )}

                <div className="flex flex-col gap-2 border-t border-coderx-elements-borderColor pt-4 sm:flex-row sm:items-center sm:justify-end">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="min-h-11 w-full rounded-lg border border-coderx-elements-borderColor px-4 py-2 text-sm text-coderx-elements-textSecondary transition-colors hover:bg-coderx-elements-background-depth-1 sm:w-auto"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isConnecting || !token.trim()}
                    className={classNames(
                      'flex min-h-11 w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm sm:w-auto',
                      'bg-[#303030] text-white',
                      'disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200',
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
                </div>
              </form>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
