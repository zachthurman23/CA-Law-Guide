import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { ChatMessage } from '../types';
import { GoogleGenAI } from '@google/genai';
import type { Chat } from '@google/genai';
import Spinner from './Spinner';
import { PaperAirplaneIcon, MicrophoneIcon } from './IconComponents';

const ChatAssistant: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentInput, setCurrentInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const chatRef = useRef<Chat | null>(null);
  const recognitionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);
  
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setCurrentInput(prev => prev ? `${prev} ${transcript}` : transcript);
      };
      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
      };
      recognitionRef.current = recognition;
    }

    const initChat = () => {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      chatRef.current = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: 'You are a helpful and professional legal assistant for California law enforcement. Provide clear, concise, and accurate answers to questions about laws, procedures, and penal codes. Be professional and formal.',
        },
      });
      setMessages([{ role: 'model', content: "Hello Officer. How can I assist you with California law today?" }]);
    };
    initChat();
  }, []);
  
  const handleMicClick = () => {
    if (recognitionRef.current && !isListening) {
      recognitionRef.current.start();
    }
  };

  const handleSendMessage = useCallback(async (event: React.FormEvent) => {
    event.preventDefault();
    if (!currentInput.trim() || isLoading || !chatRef.current) return;

    const userMessage: ChatMessage = { role: 'user', content: currentInput };
    setMessages(prev => [...prev, userMessage, { role: 'model', content: '' }]);
    setCurrentInput('');
    setIsLoading(true);

    try {
      const stream = await chatRef.current.sendMessageStream({ message: currentInput });
      let text = '';
      for await (const chunk of stream) {
        text += chunk.text;
        setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1].content = text;
          return newMessages;
        });
      }
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages(prev => {
        const newMessages = [...prev];
        newMessages[newMessages.length - 1].content = "Sorry, I encountered an error. Please try again.";
        return newMessages;
      });
    } finally {
      setIsLoading(false);
    }
  }, [currentInput, isLoading]);
  
  return (
    <div className="flex flex-col h-full" style={{height: 'calc(100vh - 140px)'}}>
      <div className="flex-grow overflow-y-auto pr-2 space-y-4">
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-xs md:max-w-md lg:max-w-2xl px-4 py-2 rounded-2xl ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
              <p className="whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}
        {isLoading && messages[messages.length-1]?.role === 'model' && (
            <div className="flex justify-start">
                 <div className="max-w-xs md:max-w-md lg:max-w-2xl px-4 py-2 rounded-2xl bg-gray-700 text-gray-200">
                    <Spinner />
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="mt-4">
        <div className="flex items-center gap-2 bg-gray-800 p-2 rounded-lg">
          <input
            type="text"
            value={currentInput}
            onChange={(e) => setCurrentInput(e.target.value)}
            placeholder="Ask a question..."
            className="flex-grow bg-gray-700 border-none rounded-lg py-2 px-4 text-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            disabled={isLoading}
          />
           <button
            type="button"
            onClick={handleMicClick}
            disabled={isLoading}
            className="text-gray-400 hover:text-blue-400 disabled:text-gray-600"
          >
            <MicrophoneIcon className={`h-6 w-6 ${isListening ? 'text-red-500 animate-pulse' : ''}`} />
          </button>
          <button
            type="submit"
            disabled={isLoading || !currentInput.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white p-2 rounded-full transition-colors"
          >
            <PaperAirplaneIcon className="h-6 w-6" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatAssistant;