import React from 'react';
import { AppTab } from '../types';
import { ShieldCheckIcon, ChatBubbleLeftRightIcon, DocumentTextIcon, LanguageIcon, ClockIcon } from './IconComponents';

interface TabsProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
}

const tabOptions = [
  { tab: AppTab.PenalCode, label: 'Codes', Icon: ShieldCheckIcon },
  { tab: AppTab.Chat, label: 'Chat', Icon: ChatBubbleLeftRightIcon },
  { tab: AppTab.Report, label: 'Report', Icon: DocumentTextIcon },
  { tab: AppTab.Translator, label: 'Translate', Icon: LanguageIcon },
  { tab: AppTab.History, label: 'History', Icon: ClockIcon },
];

const Tabs: React.FC<TabsProps> = ({ activeTab, setActiveTab }) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 flex justify-around z-20">
      {tabOptions.map(({ tab, label, Icon }) => (
        <button
          key={tab}
          onClick={() => setActiveTab(tab)}
          className={`flex flex-col items-center justify-center w-full pt-2 pb-1 text-xs transition-colors duration-200 ease-in-out focus:outline-none ${
            activeTab === tab ? 'text-blue-400' : 'text-gray-400 hover:text-blue-300'
          }`}
        >
          <Icon className="h-6 w-6 mb-1" />
          <span className="tracking-tight">{label}</span>
        </button>
      ))}
    </nav>
  );
};

export default Tabs;
