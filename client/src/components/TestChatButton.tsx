import { useState } from 'react';
import { ChatCompanion } from './ChatCompanion';
import { MessageCircle, X } from 'lucide-react';

export function TestChatButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Chat Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-14 h-14 rounded-full bg-blue-600 hover:bg-blue-700 flex items-center justify-center cursor-pointer shadow-lg transition-all duration-200 hover:scale-105"
        >
          {isOpen ? (
            <X className="text-white h-6 w-6" />
          ) : (
            <MessageCircle className="text-white h-6 w-6" />
          )}
        </button>
      </div>

      {/* Chat Interface */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-40 w-96 h-96 bg-white rounded-lg shadow-xl border border-gray-200">
          <ChatCompanion />
        </div>
      )}
    </>
  );
}