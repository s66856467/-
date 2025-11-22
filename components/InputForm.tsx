
import React, { useState } from 'react';
import { Gender, UserProfile } from '../types';

interface InputFormProps {
  onSubmit: (profile: UserProfile) => void;
  isLoading: boolean;
}

const InputForm: React.FC<InputFormProps> = ({ onSubmit, isLoading }) => {
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [birthTime, setBirthTime] = useState('12:00');
  const [gender, setGender] = useState<Gender>(Gender.MALE);
  const [birthPlace, setBirthPlace] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ name, birthDate, birthTime, gender, birthPlace });
  };

  return (
    <div className="w-full max-w-md mx-auto bg-mystic-purple/20 border border-mystic-gold/30 p-8 rounded-xl backdrop-blur-sm shadow-2xl">
      <h2 className="text-2xl font-bold text-center text-mystic-gold mb-6">请输入生辰八字</h2>
      <form onSubmit={handleSubmit} className="space-y-5">
        
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">姓名</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2 bg-mystic-dark/80 border border-gray-600 rounded-lg focus:border-mystic-gold focus:ring-1 focus:ring-mystic-gold text-white outline-none transition-all"
            placeholder="请输入您的姓名"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">性别</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as Gender)}
              className="w-full px-4 py-2 bg-mystic-dark/80 border border-gray-600 rounded-lg focus:border-mystic-gold text-white outline-none"
            >
              <option value={Gender.MALE}>男</option>
              <option value={Gender.FEMALE}>女</option>
            </select>
          </div>
          <div>
             <label className="block text-sm font-medium text-gray-300 mb-1">出生地点</label>
            <input
              type="text"
              required
              value={birthPlace}
              onChange={(e) => setBirthPlace(e.target.value)}
              className="w-full px-4 py-2 bg-mystic-dark/80 border border-gray-600 rounded-lg focus:border-mystic-gold text-white outline-none"
              placeholder="例如：北京"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">出生日期 (公历)</label>
            <input
              type="date"
              required
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full px-4 py-2 bg-mystic-dark/80 border border-gray-600 rounded-lg focus:border-mystic-gold text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">出生时间</label>
            <input
              type="time"
              required
              value={birthTime}
              onChange={(e) => setBirthTime(e.target.value)}
              className="w-full px-4 py-2 bg-mystic-dark/80 border border-gray-600 rounded-lg focus:border-mystic-gold text-white outline-none"
            />
          </div>
        </div>

        {/* Warning Box for Calendar Type */}
        <div className="bg-amber-900/30 border border-amber-700/50 p-3 rounded text-xs text-amber-200 flex items-start">
            <span className="mr-2 text-lg">⚠️</span>
            <div>
                <strong>重要提示：</strong> 请务必输入您的身份证上的<span className="text-white underline decoration-amber-500 underline-offset-2">公历（阳历）</span>日期。
                <br/>如果输入农历，会导致日柱偏差（如甲戌变甲申）。
            </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 px-6 bg-gradient-to-r from-mystic-red to-purple-800 text-white font-bold rounded-lg hover:from-red-700 hover:to-purple-900 transform transition hover:scale-[1.02] shadow-lg disabled:opacity-50 disabled:cursor-not-allowed mt-4 border border-mystic-gold/50"
        >
          {isLoading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              推演天机中...
            </span>
          ) : (
            "开始排盘"
          )}
        </button>
      </form>
    </div>
  );
};

export default InputForm;
