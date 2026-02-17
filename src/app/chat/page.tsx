'use client';

import '@/app/globals.css';
import { useEffect, useMemo, useState } from 'react';
import { DefaultChatTransport, ToolUIPart } from 'ai';
import { useChat } from '@ai-sdk/react';

import {
  PromptInput,
  PromptInputBody,
  PromptInputTextarea,
} from '@/components/ai-elements/prompt-input';

import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from '@/components/ai-elements/conversation';

import {
  Message,
  MessageContent,
  MessageResponse,
} from '@/components/ai-elements/message';

import {
  Tool,
  ToolHeader,
  ToolContent,
  ToolInput,
  ToolOutput,
} from '@/components/ai-elements/tool';

// ✅ helper: extract options A/B/C/D from assistant text
function extractABCDOptions(text: string) {
  /**
   * Supports formats like:
   * A) option text
   * B) option text
   * C) option text
   * D) option text
   *
   * or:
   * A. ...
   * B. ...
   *
   * or:
   * A - ...
   */
  const lines = text.split('\n').map((l) => l.trim());
  const options: Record<'A' | 'B' | 'C' | 'D', string | null> = {
    A: null,
    B: null,
    C: null,
    D: null,
  };

  for (const line of lines) {
    const match = line.match(/^([ABCD])[\)\.\-:]\s*(.+)$/i);
    if (match) {
      const key = match[1].toUpperCase() as 'A' | 'B' | 'C' | 'D';
      options[key] = match[2];
    }
  }

  // Only show buttons if ALL 4 exist
  const hasAll =
    options.A && options.B && options.C && options.D;

  return hasAll ? options : null;
}

function Chat() {
  const [input, setInput] = useState<string>('');

  const { messages, setMessages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
    }),
  });

  useEffect(() => {
    const fetchMessages = async () => {
      const res = await fetch('/api/chat');
      const data = await res.json();
      setMessages([...data]);
    };
    fetchMessages();
  }, [setMessages]);

  const handleSubmit = async () => {
    if (!input.trim()) return;
    sendMessage({ text: input });
    setInput('');
  };

  const sendOption = (opt: 'A' | 'B' | 'C' | 'D') => {
    // ✅ send only the selected letter or you can send full text like: `Option A`
    sendMessage({ text: opt });
  };

  return (
    <div className="w-full p-6 relative size-full h-screen">
      <div className="flex flex-col h-full">
        <Conversation className="h-full">
          <ConversationContent>
            {messages.map((message) => (
              <div key={message.id}>
                {message.parts?.map((part, i) => {
                  if (part.type === 'text') {
                    const text = part.text ?? '';
                    const abcd = extractABCDOptions(text);

                    return (
                      <Message key={`${message.id}-${i}`} from={message.role}>
                        <MessageContent>
                          <MessageResponse>{text}</MessageResponse>

                          {/* ✅ If assistant output contains A/B/C/D, show buttons */}
                          {message.role === 'assistant' && abcd && (
                            <div className="mt-4 flex flex-wrap gap-3">
                              {(['A', 'B', 'C', 'D'] as const).map((opt) => (
                                <button
                                  key={opt}
                                  onClick={() => sendOption(opt)}
                                  disabled={status !== 'ready'}
                                  className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-100 disabled:opacity-50"
                                >
                                  {opt}: {abcd[opt]}
                                </button>
                              ))}
                            </div>
                          )}
                        </MessageContent>
                      </Message>
                    );
                  }

                  if (part.type?.startsWith('tool-')) {
                    return (
                      <Tool key={`${message.id}-${i}`}>
                        <ToolHeader
                          type={(part as ToolUIPart).type}
                          state={(part as ToolUIPart).state || 'output-available'}
                          className="cursor-pointer"
                        />
                        <ToolContent>
                          <ToolInput input={(part as ToolUIPart).input || {}} />
                          <ToolOutput
                            output={(part as ToolUIPart).output}
                            errorText={(part as ToolUIPart).errorText}
                          />
                        </ToolContent>
                      </Tool>
                    );
                  }

                  return null;
                })}
              </div>
            ))}
            <ConversationScrollButton />
          </ConversationContent>
        </Conversation>

        <PromptInput onSubmit={handleSubmit} className="mt-20">
          <PromptInputBody>
            <PromptInputTextarea
              onChange={(e) => setInput(e.target.value)}
              className="md:leading-10"
              value={input}
              placeholder="Type your message..."
              disabled={status !== 'ready'}
            />
          </PromptInputBody>
        </PromptInput>
      </div>
    </div>
  );
}

export default Chat;
