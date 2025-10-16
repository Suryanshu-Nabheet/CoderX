import { useStore } from '@nanostores/react';
import { ClientOnly } from 'remix-utils/client-only';
import { chatStore } from '~/lib/stores/chat';
import { classNames } from '~/utils/classNames';
import { HeaderActionButtons } from './HeaderActionButtons.client';
import { ChatDescription } from '~/lib/persistence/ChatDescription.client';

export function Header() {
  const chat = useStore(chatStore);

  return (
    <header
      className={classNames('flex items-center px-4 border-b h-[var(--header-height)]', {
        'border-transparent': !chat.started,
        'border-coderx-elements-borderColor': chat.started,
      })}
    >
      <div className="flex items-center gap-3 z-logo text-coderx-elements-textPrimary cursor-pointer">
        <div className="flex items-center gap-2">
          <img src="/logo.png" alt="CoderX Logo" className="w-8 h-8 object-contain" />
          <a href="/" className="text-2xl font-semibold text-accent flex items-center">
            <span className="text-white font-bold">Coder</span>
            <span className="text-blue-400 font-bold">X</span>
          </a>
        </div>
      </div>
      {chat.started && ( // Display ChatDescription and HeaderActionButtons only when the chat has started.
        <>
          <span className="flex-1 px-4 truncate text-center text-coderx-elements-textPrimary">
            <ClientOnly>{() => <ChatDescription />}</ClientOnly>
          </span>
          <ClientOnly>
            {() => (
              <div className="">
                <HeaderActionButtons chatStarted={chat.started} />
              </div>
            )}
          </ClientOnly>
        </>
      )}
    </header>
  );
}
