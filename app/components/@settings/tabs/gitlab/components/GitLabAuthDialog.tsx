import * as Dialog from '@radix-ui/react-dialog';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { classNames } from '~/utils/classNames';
import { useGitLabConnection } from '~/lib/hooks';

interface GitLabAuthDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GitLabAuthDialog({ isOpen, onClose }: GitLabAuthDialogProps) {
  const { isConnecting, error, connect } = useGitLabConnection();
  const [token, setToken] = useState('');
  const [gitlabUrl, setGitlabUrl] = useState('https://gitlab.com');

  const handleConnect = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!token.trim()) {
      toast.error('Please enter your GitLab access token');
      return;
    }

    try {
      await connect(token, gitlabUrl);
      toast.success('Successfully connected to GitLab!');
      setToken('');
      onClose();
    } catch (error) {
      // Error handling is done in the hook
      console.error('GitLab connect failed:', error);
    }
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[10000]" />
        <div className="fixed inset-0 z-[10000] flex items-center justify-center overflow-y-auto p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="max-h-[calc(100dvh-2rem)] w-full max-w-[31.25rem] overflow-y-auto overscroll-contain"
          >
            <Dialog.Content
              className="w-full rounded-lg border border-coderx-elements-borderColor bg-coderx-elements-background-depth-2 p-4 shadow-xl dark:border-coderx-elements-borderColor-dark sm:p-6"
              aria-describedby="gitlab-auth-description"
            >
              <Dialog.Title className="mb-4 text-lg font-semibold text-coderx-elements-textPrimary dark:text-coderx-elements-textPrimary-dark">
                Connect to GitLab
              </Dialog.Title>

              <div className="mb-5 flex min-w-0 items-center gap-3 sm:mb-6">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                    <path
                      fill="currentColor"
                      d="M22.65 14.39L12 22.13 1.35 14.39a.84.84 0 0 1-.3-.94l1.22-3.78 2.44-7.51A.42.42 0 0 1 4.82 2a.43.43 0 0 1 .58 0 .42.42 0 0 1 .11.18l2.44 7.49h8.1l2.44-7.51A.42.42 0 0 1 18.6 2a.43.43 0 0 1 .58 0 .42.42 0 0 1 .11.18l2.44 7.51L23 13.45a.84.84 0 0 1-.35.94z"
                    />
                  </svg>
                </div>
                <div className="min-w-0">
                  <h3 className="break-words text-base font-medium text-coderx-elements-textPrimary dark:text-coderx-elements-textPrimary-dark">
                    GitLab Connection
                  </h3>
                  <p
                    id="gitlab-auth-description"
                    className="break-words text-sm text-coderx-elements-textSecondary dark:text-coderx-elements-textSecondary-dark [overflow-wrap:anywhere]"
                  >
                    Connect your GitLab account to deploy your projects
                  </p>
                </div>
              </div>

              <form onSubmit={handleConnect} className="space-y-4">
                <div>
                  <label
                    htmlFor="gitlab-auth-url"
                    className="mb-2 block text-sm text-coderx-elements-textSecondary dark:text-coderx-elements-textSecondary-dark"
                  >
                    GitLab URL
                  </label>
                  <input
                    id="gitlab-auth-url"
                    type="url"
                    value={gitlabUrl}
                    onChange={(e) => setGitlabUrl(e.target.value)}
                    disabled={isConnecting}
                    required
                    placeholder="https://gitlab.com"
                    className={classNames(
                      'w-full px-3 py-2 rounded-lg text-sm',
                      'bg-coderx-elements-background-depth-2 dark:bg-coderx-elements-background-depth-3',
                      'border border-coderx-elements-borderColor dark:border-coderx-elements-borderColor-dark',
                      'text-coderx-elements-textPrimary dark:text-coderx-elements-textPrimary-dark',
                      'placeholder-coderx-elements-textTertiary dark:placeholder-coderx-elements-textTertiary-dark',
                      'focus:outline-none focus:ring-2 focus:ring-orange-500',
                      'disabled:opacity-50 disabled:cursor-not-allowed',
                    )}
                  />
                </div>

                <div>
                  <label
                    htmlFor="gitlab-auth-token"
                    className="mb-2 block text-sm text-coderx-elements-textSecondary dark:text-coderx-elements-textSecondary-dark"
                  >
                    Access Token
                  </label>
                  <input
                    id="gitlab-auth-token"
                    type="password"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    disabled={isConnecting}
                    placeholder="Enter your GitLab token"
                    className={classNames(
                      'w-full px-3 py-2 rounded-lg text-sm',
                      'bg-coderx-elements-background-depth-2 dark:bg-coderx-elements-background-depth-3',
                      'border border-coderx-elements-borderColor dark:border-coderx-elements-borderColor-dark',
                      'text-coderx-elements-textPrimary dark:text-coderx-elements-textPrimary-dark',
                      'placeholder-coderx-elements-textTertiary dark:placeholder-coderx-elements-textTertiary-dark',
                      'focus:outline-none focus:ring-2 focus:ring-orange-500',
                      'disabled:opacity-50 disabled:cursor-not-allowed',
                    )}
                    required
                  />
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-coderx-elements-textSecondary dark:text-coderx-elements-textSecondary-dark">
                    <a
                      href={`${gitlabUrl}/-/user_settings/personal_access_tokens`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-orange-500 inline-flex items-center gap-1"
                    >
                      Get your token
                      <div className="i-ph:arrow-square-out w-3 h-3" />
                    </a>
                    <span aria-hidden="true">•</span>
                    <span className="min-w-0 break-words [overflow-wrap:anywhere]">
                      Required scopes: api, read_repository
                    </span>
                  </div>
                </div>

                {error && (
                  <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700">
                    <p className="break-words text-sm text-red-800 dark:text-red-200 [overflow-wrap:anywhere]">
                      {error}
                    </p>
                  </div>
                )}

                <div className="flex flex-col gap-2 border-t border-coderx-elements-borderColor pt-4 sm:flex-row sm:justify-end">
                  <motion.button
                    type="button"
                    onClick={onClose}
                    className="min-h-11 w-full rounded-lg border border-coderx-elements-borderColor bg-coderx-elements-background-depth-2 px-4 py-2 text-sm text-coderx-elements-textSecondary dark:border-coderx-elements-borderColor-dark dark:bg-coderx-elements-background-depth-3 dark:text-coderx-elements-textSecondary-dark sm:w-auto"
                    disabled={isConnecting}
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    type="submit"
                    disabled={isConnecting || !token.trim()}
                    className={classNames(
                      'inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm sm:w-auto',
                      'bg-orange-500 text-white',
                      'disabled:opacity-50 disabled:cursor-not-allowed',
                    )}
                  >
                    {isConnecting ? (
                      <>
                        <div className="i-ph:spinner-gap animate-spin w-4 h-4" />
                        Connecting...
                      </>
                    ) : (
                      <>
                        <div className="i-ph:plug-charging w-4 h-4" />
                        Connect to GitLab
                      </>
                    )}
                  </motion.button>
                </div>
              </form>
            </Dialog.Content>
          </motion.div>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
