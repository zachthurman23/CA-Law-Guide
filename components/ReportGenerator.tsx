import React, { useState, useCallback } from 'react';
import { generateReportSynopsis } from '../services/geminiService';
import { addHistoryItem } from '../utils/historyManager';
import { useAuth } from '../context/AuthContext';
import { HistoryItemType } from '../types';
import Spinner from './Spinner';

const ReportGenerator: React.FC = () => {
  const [details, setDetails] = useState<string>('');
  const [synopsis, setSynopsis] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { currentUser } = useAuth();

  const handleGenerate = useCallback(async () => {
    if (!details.trim() || !currentUser) return;

    setIsLoading(true);
    setError(null);
    setSynopsis('');

    try {
      const generatedSynopsis = await generateReportSynopsis(details);
      setSynopsis(generatedSynopsis);
      addHistoryItem(currentUser.uid, {
          type: HistoryItemType.Report,
          notes: details,
          synopsis: generatedSynopsis,
      });
    } catch (err: any) {
      setError(err.message || 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [details, currentUser]);

  const handleCopy = () => {
    navigator.clipboard.writeText(synopsis);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-100 mb-2">Police Report Synopsis Generator</h2>
        <p className="text-gray-400">Enter your field notes, and the AI will draft a professional, third-person synopsis for your report.</p>
      </div>

      <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
        <label htmlFor="report-details" className="block text-sm font-medium text-gray-400 mb-2">
          Officer's Notes / Incident Details
        </label>
        <textarea
          id="report-details"
          rows={10}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="e.g., At 1430 hours, I was dispatched to 123 Main St regarding a possible 459 PC. Upon arrival, I contacted the victim, John Doe..."
          className="w-full bg-gray-700 border border-gray-600 rounded-lg py-2 px-4 text-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
      </div>

      <button
        onClick={handleGenerate}
        disabled={isLoading || !details.trim()}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center transition-colors text-lg"
      >
        {isLoading ? <Spinner /> : 'Generate Synopsis'}
      </button>

      {error && (
        <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg text-center">
          <p><strong>Error:</strong> {error}</p>
        </div>
      )}

      {synopsis && (
        <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 space-y-3">
          <div className="flex justify-between items-center">
             <h3 className="text-xl font-bold text-gray-100">Generated Synopsis</h3>
             <button onClick={handleCopy} className="text-sm bg-gray-700 hover:bg-gray-600 text-gray-300 py-1 px-3 rounded-md">Copy</button>
          </div>
          <div className="bg-gray-900 p-4 rounded-md">
            <p className="text-gray-300 whitespace-pre-wrap">{synopsis}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportGenerator;