import React, { useState } from 'react';
import Header from './components/Header';
import Tabs from './components/Tabs';
import PenalCodeLookup from './components/PenalCodeLookup';
import ReportGenerator from './components/ReportGenerator';
import Translator from './components/Translator';
import ChatAssistant from './components/ChatAssistant';
import History from './components/History';
import AuthPage from './components/AuthPage';
import { AppTab } from './types';
import { useAuth } from './context/AuthContext';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.PenalCode);
  const { currentUser } = useAuth();

  const renderContent = () => {
    switch (activeTab) {
      case AppTab.PenalCode:
        return <PenalCodeLookup />;
      case AppTab.Chat:
        return <ChatAssistant />;
      case AppTab.Report:
        return <ReportGenerator />;
      case AppTab.Translator:
        return <Translator />;
      case AppTab.History:
        return <History />;
      default:
        return <PenalCodeLookup />;
    }
  };

  if (!currentUser) {
    return <AuthPage />;
  }

  return (
    <div className="bg-gray-900 text-gray-200 min-h-screen font-sans">
      <Header />
      <main className="container mx-auto px-4 py-4 pb-24">
        {renderContent()}
      </main>
      <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
};

export default App;