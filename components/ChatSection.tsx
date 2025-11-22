
import React, { useState, useRef, useEffect } from 'react';
import { AstrologyReport, ChatMessage, UserProfile } from '../types';
import { chatWithAstrologist } from '../services/geminiService';

interface ChatSectionProps {
  report: AstrologyReport;
  profile: UserProfile;
}

const ChatSection: React.FC<ChatSectionProps> = ({ report, profile }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: `您好，我是您的专属AI命理师。我对您的八字和紫微命盘已经了然于胸。针对刚才的排盘结果，您还有什么具体想问的吗？（例如：我今年适合跳槽吗？我的正缘什么时候出现？）`,
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const responseText = await chatWithAstrologist(userMsg.content, report, profile);
      const botMsg: ChatMessage = {
        role: 'assistant',
        content: responseText,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "系统繁忙，请稍后再试。",
        timestamp: Date.now()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto mt-12 animate-fade-in">
      <div className="bg-mystic-dark border border-mystic-gold/30 rounded-t-xl overflow-hidden shadow-2xl">
        <div className="bg-gradient-to-r from-mystic-purple to-mystic-dark p-4 border-b border-mystic-gold/20 flex items-center">
          <div className="h-3 w-3 rounded-full bg-green-400 mr-2 animate-pulse"></div>
          <h3 className="text-mystic-gold font-bold text-lg font-serif">AI 命理师在线解惑</h3>
        </div>

        <div className="h-[400px] overflow-y-auto p-4 space-y-4 bg-black/20 scroll-bar-hide">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`
                max-w-[85%] md:max-w-[70%] p-3 rounded-lg text-sm leading-relaxed
                ${msg.role === 'user' 
                  ? 'bg-mystic-purple text-white rounded-br-none border border-purple-500/50' 
                  : 'bg-gray-800 text-gray-200 rounded-bl-none border border-gray-700'}
              `}>
                {msg.content}
              </div>
            </div>
          ))}
          {isLoading && (
             <div className="flex justify-start">
               <div className="bg-gray-800 text-gray-400 p-3 rounded-lg rounded-bl-none text-xs flex items-center">
                 <span className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-1 animate-bounce"></span>
                 <span className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-1 animate-bounce delay-100"></span>
                 <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-200"></span>
               </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 bg-gray-900 border-t border-gray-800 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="请输入您的问题，例如：'根据我的紫微盘，我的财运主要来自哪里？'"
            className="flex-grow bg-black/40 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-mystic-gold transition-colors"
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="bg-mystic-gold hover:bg-yellow-600 text-black font-bold px-6 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            发送
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatSection;
