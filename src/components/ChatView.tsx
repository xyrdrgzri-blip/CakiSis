import { useEffect, useRef, useState } from 'react';
import { CakeSlice, Clock, MapPin, MessageCircle, RotateCcw, Send } from 'lucide-react';
import {
  BUSINESS_INFO,
  SUGGESTED_QUESTIONS,
  VERIFIED_CAKES,
} from '../chatbot/knowledgeBase';

export interface ChatMessage {
  id: string;
  sender: 'bot' | 'customer';
  text: string;
  timestamp: string;
}

interface ChatViewProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  onClearChat: () => void;
  onNavigateMenu: () => void;
}

const LOGO_PATH = '/src/assets/images/cakesis_bakery_logo_1796190893226.jpg';

export function ChatView({
  messages,
  onSendMessage,
  onClearChat,
  onNavigateMenu,
}: ChatViewProps) {
  const [inputValue, setInputValue] = useState('');
  const [logoError, setLogoError] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setInputValue('');
    inputRef.current?.focus();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* CakeSis Intro Header Banner */}
      <section
        aria-label="CakeSis Assistant Introduction"
        className="mb-6 flex flex-col gap-4 rounded-2xl border border-[#EAD8D0] bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
      >
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#EAD8D0] bg-[#FDF3EE] flex items-center justify-center sm:h-16 sm:w-16">
            {!logoError ? (
              <img
                src={LOGO_PATH}
                alt="CakeSis Strawberry Cake Emblem"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <CakeSlice className="h-7 w-7 text-[#B63B5B]" aria-hidden="true" />
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <h1 className="font-display text-2xl font-bold tracking-tight text-[#3B2621] sm:text-3xl">
                {BUSINESS_INFO.chatbotName}
              </h1>
              <span className="text-sm font-medium text-[#755B53]">
                {BUSINESS_INFO.businessName}
              </span>
            </div>
            <p className="mt-0.5 text-sm font-medium text-[#B63B5B]">
              “{BUSINESS_INFO.tagline}”
            </p>
            <p className="mt-1 text-xs text-[#755B53]">
              Virtual Assistant Prototype · Not connected to live Facebook Messenger or live inventory
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-1 text-xs text-[#6D524A] sm:items-end sm:text-right shrink-0">
          <p className="font-medium text-[#3B2621]">
            {BUSINESS_INFO.shortLocation} <span aria-hidden="true">·</span> {BUSINESS_INFO.shortHours}
          </p>
          <p>Order via {BUSINESS_INFO.orderingMethod}</p>
        </div>
      </section>

      {/* Main Two-Column Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Primary Chat Column */}
        <section
          aria-label="Customer Service Chat"
          className="flex flex-col overflow-hidden rounded-2xl border border-[#EAD8D0] bg-white lg:col-span-8"
        >
          {/* Chat Transcript Area */}
          <div
            data-testid="chat-transcript"
            role="log"
            aria-live="polite"
            aria-label="Conversation history"
            className="flex-1 space-y-4 overflow-y-auto bg-[#FFFDFB] p-4 sm:p-5 min-h-[320px] max-h-[50vh] lg:min-h-[380px] lg:max-h-[420px]"
          >
            {messages.map((msg) => {
              const isBot = msg.sender === 'bot';
              return (
                <div
                  key={msg.id}
                  data-testid={isBot ? 'bot-message' : 'customer-message'}
                  className={`flex flex-col ${isBot ? 'items-start' : 'items-end'}`}
                >
                  <div className="mb-1 flex items-center gap-2 px-1 text-xs text-[#755B53]">
                    <span className="font-semibold text-[#3B2621]">
                      {isBot ? 'CakeSis' : 'You'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{msg.timestamp}</span>
                  </div>
                  <div
                    className={`max-w-[88%] sm:max-w-[80%] whitespace-pre-line rounded-2xl px-4 py-3 text-[15px] leading-relaxed ${
                      isBot
                        ? 'rounded-bl-sm border border-[#EED9D1] bg-[#FDF3EE] text-[#3B2621]'
                        : 'rounded-br-sm bg-[#B63B5B] text-white'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Question Buttons */}
          <div className="border-t border-[#F0E1DA] bg-[#FFF9F6] px-4 py-3 sm:px-6">
            <p className="mb-2 text-xs font-medium text-[#755B53]">
              Quick questions
            </p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_QUESTIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSendMessage(item.prompt)}
                  className="inline-flex min-h-[40px] items-center rounded-lg border border-[#E5CCC3] bg-white px-3.5 py-2 text-xs font-semibold text-[#4E342E] transition-colors duration-150 hover:border-[#C94A6A] hover:bg-[#FCECEF] hover:text-[#8E2440] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B63B5B] cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Message Input Composer */}
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-2 border-t border-[#EAD8D0] bg-white p-4 sm:flex-row sm:items-center sm:px-6"
          >
            <label htmlFor="chat-message-input" className="sr-only">
              Ask CakeSis a question about Mira’s Cake
            </label>
            <input
              ref={inputRef}
              id="chat-message-input"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask about cake flavors, prices, location, hours, or ordering..."
              className="min-h-[44px] flex-1 rounded-xl border border-[#DFC7BE] bg-[#FFFDFB] px-4 py-2.5 text-sm text-[#3B2621] placeholder:text-[#967C74] focus:border-[#B63B5B] focus:outline-none focus:ring-2 focus:ring-[#FADCE4]"
            />
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="submit"
                disabled={!inputValue.trim()}
                className="inline-flex min-h-[44px] flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl bg-[#B63B5B] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#9E2F4C] disabled:cursor-not-allowed disabled:bg-[#E3B9C3] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B63B5B] cursor-pointer"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Send</span>
              </button>
              <button
                type="button"
                onClick={onClearChat}
                aria-label="Clear chat history"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#DFC7BE] bg-white px-4 py-2.5 text-sm font-medium text-[#5A4038] transition-colors duration-150 hover:border-[#C94A6A] hover:bg-[#FCECEF] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B63B5B] cursor-pointer lg:hidden"
              >
                <RotateCcw className="h-4 w-4 text-[#B63B5B]" aria-hidden="true" />
                <span>Clear</span>
              </button>
            </div>
          </form>
        </section>

        {/* Verified Bakery Reference Sidebar (Desktop & Below on Mobile) */}
        <aside
          aria-label="Verified Mira's Cake Quick Reference"
          className="space-y-5 lg:col-span-4"
        >
          <div className="rounded-2xl border border-[#EAD8D0] bg-white p-5">
            <div className="flex items-center justify-between gap-2 border-b border-[#F2E4DE] pb-3">
              <h2 className="font-display text-lg font-semibold text-[#3B2621]">
                Verified Cake Prices
              </h2>
              <button
                type="button"
                onClick={onNavigateMenu}
                className="text-xs font-semibold text-[#B63B5B] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Full menu
              </button>
            </div>

            <ul className="mt-2.5 divide-y divide-[#F6ECE8]">
              {VERIFIED_CAKES.map((cake) => (
                <li key={cake.id} className="flex items-center justify-between gap-3 py-1.5">
                  <button
                    type="button"
                    onClick={() => onSendMessage(`How much is ${cake.name}?`)}
                    className="flex min-w-0 items-center gap-2.5 text-left text-sm font-medium text-[#4A322C] transition-colors hover:text-[#B63B5B] cursor-pointer"
                  >
                    <img
                      src={cake.imagePath}
                      alt={cake.name}
                      referrerPolicy="no-referrer"
                      className="h-8 w-8 shrink-0 rounded-lg border border-[#EAD8D0] object-cover"
                    />
                    <span className="truncate">{cake.name}</span>
                  </button>
                  <span className="tabular-nums shrink-0 text-sm font-semibold text-[#3B2621]">
                    {cake.formattedPrice}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#EAD8D0] bg-[#FDF3EE] p-5">
            <h2 className="font-display text-lg font-semibold text-[#3B2621]">
              Store Details
            </h2>
            <dl className="mt-3 space-y-3 text-sm text-[#4E342E]">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B63B5B]" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-medium text-[#755B53]">Location</dt>
                  <dd className="font-medium text-[#3B2621]">{BUSINESS_INFO.location}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#B63B5B]" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-medium text-[#755B53]">Operating Hours</dt>
                  <dd className="font-medium text-[#3B2621]">{BUSINESS_INFO.operatingHours}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B63B5B]" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-medium text-[#755B53]">Ordering & Stock Check</dt>
                  <dd className="font-medium text-[#3B2621]">
                    {BUSINESS_INFO.orderingMethod} only
                  </dd>
                </div>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
