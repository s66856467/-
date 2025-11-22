
import React from 'react';
import { AstrologyReport } from '../types';

interface AnalysisSectionProps {
  data: AstrologyReport;
}

const Section: React.FC<{ title: string; content: string; icon?: string; fullWidth?: boolean }> = ({ title, content, icon, fullWidth }) => (
  <div className={`mb-6 bg-mystic-dark/40 p-5 rounded-lg border-l-4 border-mystic-purple hover:bg-mystic-dark/60 transition-colors avoid-break ${fullWidth ? 'col-span-full' : ''}`}>
    <h4 className="text-lg font-bold text-purple-300 mb-3 flex items-center">
      {icon && <span className="mr-2 text-xl">{icon}</span>}
      {title}
    </h4>
    <p className="text-gray-300 leading-relaxed whitespace-pre-line text-justify text-sm md:text-base">
      {content}
    </p>
  </div>
);

const getRatingColor = (rating: string) => {
  if (rating.includes('大吉')) return 'text-green-400 font-extrabold';
  if (rating.includes('吉')) return 'text-green-300 font-bold';
  if (rating.includes('大凶')) return 'text-red-500 font-extrabold';
  if (rating.includes('凶')) return 'text-red-400 font-bold';
  return 'text-yellow-200 opacity-80'; // 平
};

const AnalysisSection: React.FC<AnalysisSectionProps> = ({ data }) => {
  const { interpretation, period9 } = data;

  return (
    <div className="space-y-8 animate-fade-in-up">
      
      {/* General Interpretation */}
      <div>
        <h3 className="text-2xl font-bold text-mystic-gold mb-6 text-center font-serif avoid-break">
          命理详批 (Destiny Interpretation)
        </h3>
        
        {/* Past 10 Years Retrospective - Table Format */}
        <div className="mb-8 bg-black/20 rounded-xl p-4 border border-gray-700/50 shadow-lg avoid-break">
            <h4 className="text-lg font-bold text-mystic-gold mb-4 flex items-center border-b border-gray-700 pb-2">
                <span>📜</span>
                <span className="ml-2">前事回溯验证 (近10年)</span>
            </h4>
            <div className="overflow-x-auto">
                <table className="min-w-full text-sm text-left">
                    <thead className="bg-mystic-purple/20 text-gray-300 font-bold">
                        <tr>
                            <th className="px-4 py-2 rounded-tl-lg">年份</th>
                            <th className="px-4 py-2 w-20">吉凶</th>
                            <th className="px-4 py-2 rounded-tr-lg">重大事项 / 应期</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700/50">
                        {interpretation.past_events?.map((event, idx) => (
                            <tr key={idx} className="hover:bg-white/5 transition-colors">
                                <td className="px-4 py-3 text-mystic-gold font-mono">{event.year}</td>
                                <td className={`px-4 py-3 ${getRatingColor(event.rating)}`}>{event.rating}</td>
                                <td className="px-4 py-3 text-gray-300">{event.content}</td>
                            </tr>
                        ))}
                        {(!interpretation.past_events || interpretation.past_events.length === 0) && (
                            <tr>
                                <td colSpan={3} className="px-4 py-4 text-center text-gray-500">暂无回溯数据</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            <p className="text-xs text-gray-500 mt-2 text-right">注：此表根据您提交的时间向前推算10年，用于验证命盘准确性。</p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <Section title="性格与天赋 (一柱论命)" content={interpretation.personality} icon="🧠" />
          <Section title="事业与正财" content={interpretation.career_wealth} icon="💼" />
          
          {/* Deep Dive into Family & Assets */}
          <Section title="家庭与资产深度解析 (田宅/财帛)" content={interpretation.family_wealth_deep_dive} icon="🏠" />
          
          <Section title="婚姻与情感 (日支详断)" content={interpretation.marriage_love} icon="❤️" />
          <Section title="健康与疾厄" content={interpretation.health_analysis} icon="🌿" />
        </div>
      </div>

      {/* Period 9 Special Section */}
      <div className="bg-gradient-to-br from-red-950/50 to-purple-950/50 p-1 rounded-xl shadow-2xl border border-red-500/30 avoid-break">
        <div className="bg-mystic-dark/90 p-6 md:p-8 rounded-lg backdrop-blur-md">
          <div className="flex items-center justify-center mb-8">
            <div className="h-px w-12 bg-red-500"></div>
            <h3 className="text-2xl md:text-3xl font-bold text-red-400 mx-4 font-serif tracking-wider">
              九紫离火运 (2024-2043) 深度指引
            </h3>
            <div className="h-px w-12 bg-red-500"></div>
          </div>

          <p className="text-gray-300 text-center max-w-2xl mx-auto mb-8 italic border-b border-gray-700 pb-4">
            离火大运主中女、主文化、主科技。以下是未来20年的详细流年与阶段性规划：
          </p>

          <div className="space-y-8">
            <Section title="大运总纲" content={period9.overview} icon="🔥" />
            
            {/* Yearly Timeline */}
            <div className="bg-black/20 rounded-xl p-4 md:p-6 border border-gray-700/50 avoid-break">
                <h4 className="text-xl font-bold text-mystic-gold mb-4 flex items-center">
                    <span>📅</span>
                    <span className="ml-2">未来流年/阶段详解</span>
                </h4>
                <div className="space-y-4">
                    {period9.yearly_timeline?.map((item, idx) => (
                        <div key={idx} className="flex flex-col md:flex-row gap-4 border-b border-gray-700 pb-4 last:border-0 last:pb-0 avoid-break">
                            <div className="md:w-32 flex-shrink-0">
                                <span className="inline-block px-3 py-1 bg-mystic-purple/30 text-mystic-gold rounded font-bold text-sm border border-mystic-purple/50">
                                    {item.year}
                                </span>
                                <div className={`mt-2 text-xs ${getRatingColor(item.rating)}`}>
                                    运势: {item.rating}
                                </div>
                            </div>
                            <div className="flex-grow text-gray-300 text-sm leading-relaxed">
                                {item.content}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Three Pillars of Advice */}
            <div className="grid md:grid-cols-3 gap-4 avoid-break">
               <div className="bg-black/30 p-4 rounded border border-red-900/50">
                  <h5 className="text-red-300 font-bold mb-2">📈 事业机遇</h5>
                  <p className="text-sm text-gray-400 leading-relaxed">{period9.career}</p>
               </div>
               <div className="bg-black/30 p-4 rounded border border-red-900/50">
                  <h5 className="text-red-300 font-bold mb-2">💰 财富布局</h5>
                  <p className="text-sm text-gray-400 leading-relaxed">{period9.wealth}</p>
               </div>
               <div className="bg-black/30 p-4 rounded border border-red-900/50">
                  <h5 className="text-red-300 font-bold mb-2">🧘 身心修养</h5>
                  <p className="text-sm text-gray-400 leading-relaxed">{period9.health}</p>
               </div>
            </div>

            {/* Do's and Don'ts */}
            <div className="mt-8 grid md:grid-cols-2 gap-6 avoid-break">
              <div className="bg-green-900/10 p-5 rounded-lg border border-green-800/30">
                <h4 className="text-green-400 font-bold mb-4 flex items-center">
                  <span className="mr-2">✅</span> 趋吉指南
                </h4>
                <ul className="space-y-2">
                  {period9.actionable_tips?.map((tip, idx) => (
                    <li key={idx} className="flex items-start text-gray-300 text-sm group">
                      <span className="mr-2 text-green-500 group-hover:text-green-300 transition-colors">•</span> {tip}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-red-900/10 p-5 rounded-lg border border-red-800/30">
                <h4 className="text-red-400 font-bold mb-4 flex items-center">
                  <span className="mr-2">⚠️</span> 避凶警示
                </h4>
                <ul className="space-y-2">
                  {period9.warnings?.map((warn, idx) => (
                    <li key={idx} className="flex items-start text-gray-300 text-sm group">
                      <span className="mr-2 text-red-500 group-hover:text-red-300 transition-colors">•</span> {warn}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisSection;
