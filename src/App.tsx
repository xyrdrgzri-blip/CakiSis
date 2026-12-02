import { useRef, useState } from 'react';
import { Header, type AppView } from './components/Header';
import { ChatView, type ChatMessage } from './components/ChatView';
import { MenuInfoView } from './components/MenuInfoView';
import { TestLabView } from './components/TestLabView';
import {
  INITIAL_CONVERSATION_CONTEXT,
  WELCOME_MESSAGE,
  type ConversationContext,
} from './chatbot/engine';
import { classifyMessageWithMl4k } from './chatbot/api';

function formatNow(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function createInitialMessages(): ChatMessage[] {
  return [
    {
      id: 'welcome-1',
      sender: 'bot',
      text: WELCOME_MESSAGE,
      timestamp: formatNow(),
    },
  ];
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>(createInitialMessages);
  const contextRef = useRef<ConversationContext>(INITIAL_CONVERSATION_CONTEXT);

  const handleSendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const timestamp = formatNow();
    const customerMessage: ChatMessage = {
      id: `cust-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: 'customer',
      text: trimmed,
      timestamp,
    };

    setMessages((prev) => [...prev, customerMessage]);

    const classification = await classifyMessageWithMl4k(trimmed, contextRef.current);
    contextRef.current = classification.nextContext;

    const botMessage: ChatMessage = {
      id: `bot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: 'bot',
      text: classification.reply,
      timestamp: formatNow(),
    };

    setMessages((prev) => [...prev, botMessage]);
  };

  const handleClearChat = () => {
    setMessages(createInitialMessages());
    contextRef.current = INITIAL_CONVERSATION_CONTEXT;
    setActiveView('chat');
  };

  const handleAskFromOtherView = (question: string) => {
    setActiveView('chat');
    void handleSendMessage(question);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FFF9F6] text-[#3B2621]">
      <Header
        activeView={activeView}
        onSelectView={setActiveView}
        onClearChat={handleClearChat}
      />

      <main className="flex-1">
        {activeView === 'chat' && (
          <ChatView
            messages={messages}
            onSendMessage={handleSendMessage}
            onClearChat={handleClearChat}
            onNavigateMenu={() => setActiveView('menu')}
          />
        )}

        {activeView === 'menu' && (
          <MenuInfoView onAskAboutCake={handleAskFromOtherView} />
        )}

        {activeView === 'testlab' && (
          <TestLabView onSendToChat={handleAskFromOtherView} />
        )}
      </main>

      <footer className="border-t border-[#EAD8D0] bg-white py-4 text-center text-xs text-[#755B53]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          CakeSis: An AI-Powered Customer-Service Chatbot for Mira’s Cake · Sagaba, Santo Domingo, Nueva Ecija
        </div>
      </footer>
    </div>
  );
}
