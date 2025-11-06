import React, { useState, useEffect, useCallback } from 'react';
import { getHistory, clearHistory } from '../utils/historyManager';
import { useAuth } from '../context/AuthContext';
import { HistoryItem, HistoryItemType } from '../types';
import { ShieldCheckIcon, DocumentTextIcon, LanguageIcon, TrashIcon } from './IconComponents';
import Spinner from './Spinner';

const History: React.FC = () => {
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { currentUser } = useAuth();

  const loadHistory = useCallback(async () => {
    if (currentUser) {
      setIsLoading(true);
      const items = await getHistory(currentUser.uid);
      setHistoryItems(items);
      setIsLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleClearHistory = useCallback(async () => {
    if (currentUser) {
      await clearHistory(currentUser.uid);
      setHistoryItems([]);
    }
  }, [currentUser]);

  const renderHistoryItem = (item: HistoryItem) => {
    let icon;
    let title;
    let content;

    switch (item.type) {
      case HistoryItemType.PenalCode:
        icon = <ShieldCheckIcon className="h-6 w-6 text-blue-400" />;
        title = `Searched for: "${item.query}"`;
        content = (
          <div className="text-sm text-gray-400 mt-2">
            Found {item.results.length} result(s): {item.results.map(r => r.code).join(', ')}
          </div>
        );
        break;
      case HistoryItemType.Report:
        icon = <DocumentTextIcon className="h-6 w-6 text-green-400" />;
        title = 'Generated Report Synopsis';
        content = (
          <p className="text-sm text-gray-400 mt-2 truncate">
            Based on notes: "{item.notes}"
          </p>
        );
        break;
      case HistoryItemType.Translation:
        icon = <LanguageIcon className="h-6 w-6 text-yellow-400" />;
        title = `Translated to ${item.language}`;
        content = (
          <p className="text-sm text-gray-400 mt-2">
            "{item.fromText}" → "{item.toText}"
          </p>
        );
        break;
      default:
        return null;
    }

    return (
      <div key={item.id} className="bg-gray-800 p-4 rounded-lg border border-gray-700">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">{icon}</div>
          <div className="flex-1">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-gray-200">{title}</h3>
              <p className="text-xs text-gray-500">{new Date(item.timestamp).toLocaleString()}</p>
            </div>
            {content}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-100">Activity History</h2>
          <p className="text-gray-400">Your recent activity, saved to your account.</p>
        </div>
        {historyItems.length > 0 && (
          <button
            onClick={handleClearHistory}
            className="flex items-center gap-2 bg-red-800 hover:bg-red-700 text-red-100 font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            <TrashIcon className="h-5 w-5" />
            Clear History
          </button>
        )}
      </div>

      {isLoading ? (
         <div className="flex justify-center pt-10"><Spinner /></div>
      ) : historyItems.length === 0 ? (
        <div className="text-center text-gray-500 pt-10">
          <p>No history yet. Your recent activity will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {historyItems.map(renderHistoryItem)}
        </div>
      )}
    </div>
  );
};

export default History;