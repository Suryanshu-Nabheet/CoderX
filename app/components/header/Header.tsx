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
      className={classNames(
        'flex items-center px-4 border-b h-[var(--header-height)] bg-transparent backdrop-blur-none',
        {
          'border-transparent': !chat.started,
          'border-coderx-elements-borderColor': chat.started,
        },
      )}
      style={{ position: 'relative', zIndex: 1 }}
    >
      <div className="flex items-center gap-3 z-logo text-coderx-elements-textPrimary cursor-pointer">
        <div className="flex items-center gap-2">
          <img src="/logo.png" alt="CoderX Logo" className="w-32 h-32 object-contain drop-shadow-lg" />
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
