import React, { useState, useCallback } from 'react';
import { lookupPenalCode } from '../services/geminiService';
import { addHistoryItem } from '../utils/historyManager';
import { useAuth } from '../context/AuthContext';
import type { PenalCodeResult } from '../types';
import { HistoryItemType } from '../types';
import Spinner from './Spinner';

const PenalCodeLookup: React.FC = () => {
  const [query, setQuery] = useState<string>('');
  const [results, setResults] = useState<PenalCodeResult[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState<boolean>(false);
  const { currentUser } = useAuth();

  const handleSearch = useCallback(async (event: React.FormEvent) => {
    event.preventDefault();
    if (!query.trim() || !currentUser) return;

    setIsLoading(true);
    setError(null);
    setSearched(true);
    setResults([]);

    try {
      const penalCodeResults = await lookupPenalCode(query);
      setResults(penalCodeResults);
      if (penalCodeResults.length > 0) {
          addHistoryItem(currentUser.uid, {
              type: HistoryItemType.PenalCode,
              query: query,
              results: penalCodeResults,
          });
      }
    } catch (err: any) {
      setError(err.message || 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [query, currentUser]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-100 mb-2">California Penal Code Lookup</h2>
        <p className="text-gray-400">Enter a keyword, statute number, or a scenario to find relevant penal codes.</p>
      </div>
      
      <form onSubmit={handleSearch} className="flex items-center gap-2 bg-gray-800 p-2 rounded-lg border border-gray-700">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g., 'PC 459' or 'someone breaking into a car'"
          className="flex-grow bg-gray-700 border-none rounded-lg py-2 px-4 text-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={isLoading || !query.trim()}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-semibold py-2 px-4 rounded-lg transition-colors"
        >
          {isLoading ? <Spinner /> : 'Search'}
        </button>
      </form>

      {error && (
        <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg text-center">
          <p><strong>Error:</strong> {error}</p>
        </div>
      )}

      {isLoading && <div className="flex justify-center pt-4"><Spinner /></div>}

      {!isLoading && searched && results.length === 0 && !error && (
        <div className="text-center text-gray-400 pt-4">
          <p>No results found for your query.</p>
        </div>
      )}

      {results.length > 0 && (
        <div className="space-y-4">
          {results.map((result, index) => (
            <div key={index} className="bg-gray-800 p-4 rounded-lg border border-gray-700">
              <h3 className="text-xl font-bold text-blue-400">{result.code} - {result.title}</h3>
              <div className="mt-3 space-y-2">
                <div>
                  <h4 className="font-semibold text-gray-300">Description:</h4>
                  <ul className="list-disc list-inside text-gray-400 ml-4">
                    {result.description.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-300">Elements of the Crime:</h4>
                   <ul className="list-disc list-inside text-gray-400 ml-4">
                    {result.elements.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-300">Booking Status:</h4>
                  <p className="text-gray-400">{result.bookingStatus}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PenalCodeLookup;