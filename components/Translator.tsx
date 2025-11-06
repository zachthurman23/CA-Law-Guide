import React, { useState, useCallback, useRef, useEffect } from 'react';
import { translateText, generateSpeech } from '../services/geminiService';
import { addHistoryItem } from '../utils/historyManager';
import { useAuth } from '../context/AuthContext';
import { HistoryItemType } from '../types';
import Spinner from './Spinner';

// Helper functions from Gemini docs for audio decoding
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}


const languageOptions = [
    { value: 'Spanish', label: 'Spanish' },
    { value: 'Vietnamese', label: 'Vietnamese' },
    { value: 'Mandarin', label: 'Mandarin' },
    { value: 'Korean', label: 'Korean' },
    { value: 'Tagalog', label: 'Tagalog' },
    { value: 'Russian', label: 'Russian' },
    { value: 'Arabic', label: 'Arabic' },
];

const Translator: React.FC = () => {
    const [inputText, setInputText] = useState<string>('');
    const [translatedText, setTranslatedText] = useState<string>('');
    const [targetLanguage, setTargetLanguage] = useState<string>('Spanish');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const { currentUser } = useAuth();
    const audioContextRef = useRef<AudioContext | null>(null);

    useEffect(() => {
        // Create AudioContext on component mount
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        return () => {
            // Clean up AudioContext on unmount
            audioContextRef.current?.close();
        }
    }, []);

    const handleTranslate = useCallback(async () => {
        if (!inputText.trim() || !currentUser) return;

        setIsLoading(true);
        setError(null);
        setTranslatedText('');

        try {
            const result = await translateText(inputText, targetLanguage);
            setTranslatedText(result);
            addHistoryItem(currentUser.uid, {
                type: HistoryItemType.Translation,
                fromText: inputText,
                toText: result,
                language: targetLanguage,
            });
        } catch (err: any) {
            setError(err.message || `An error occurred while translating to ${targetLanguage}.`);
        } finally {
            setIsLoading(false);
        }
    }, [inputText, targetLanguage, currentUser]);

    const handleSpeak = async () => {
        if (!translatedText || !audioContextRef.current) return;
        setIsSpeaking(true);
        setError(null);
        try {
            const base64Audio = await generateSpeech(translatedText);
            const audioBuffer = await decodeAudioData(
                decode(base64Audio),
                audioContextRef.current,
                24000,
                1,
            );
            const source = audioContextRef.current.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(audioContextRef.current.destination);
            source.start();
            source.onended = () => setIsSpeaking(false);
        } catch (err: any) {
            setError(err.message || 'An error occurred while generating speech.');
            setIsSpeaking(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-gray-100 mb-2">Field Interview Translator</h2>
                <p className="text-gray-400">Translate common phrases to assist with interviews. You can also play the translation out loud.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                    <label htmlFor="input-text" className="block text-sm font-medium text-gray-400 mb-2">
                        English Phrase
                    </label>
                    <textarea
                        id="input-text"
                        rows={5}
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="e.g., Please show me your driver's license."
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg py-2 px-4 text-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                </div>
                 <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                    <label htmlFor="target-language" className="block text-sm font-medium text-gray-400 mb-2">
                        Translate To
                    </label>
                     <select
                        id="target-language"
                        value={targetLanguage}
                        onChange={(e) => setTargetLanguage(e.target.value)}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg py-2.5 px-4 text-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    >
                        {languageOptions.map(lang => (
                            <option key={lang.value} value={lang.value}>{lang.label}</option>
                        ))}
                    </select>
                </div>
            </div>
            
            <button
                onClick={handleTranslate}
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center transition-colors text-lg"
            >
                {isLoading ? <Spinner /> : 'Translate'}
            </button>

            {error && (
                <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg text-center">
                    <p><strong>Error:</strong> {error}</p>
                </div>
            )}

            {translatedText && (
                <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 space-y-3">
                     <div className="flex justify-between items-center">
                        <h3 className="text-xl font-bold text-gray-100">Translation</h3>
                        <button
                            onClick={handleSpeak}
                            disabled={isSpeaking}
                            className="bg-green-600 hover:bg-green-700 disabled:bg-green-800 text-white font-bold py-2 px-4 rounded-lg flex items-center justify-center transition-colors"
                        >
                            {isSpeaking ? 'Speaking...' : 'Play Audio'}
                        </button>
                    </div>
                    <div className="bg-gray-900 p-4 rounded-md">
                        <p className="text-gray-300 text-lg">{translatedText}</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Translator;