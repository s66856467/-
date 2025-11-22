
import React, { useState } from 'react';
import { BaziChart, Pillar } from '../types';
import Modal from './Modal';

interface BaziDisplayProps {
  data: BaziChart;
}

const PillarView: React.FC<{ title: string; pillar: Pillar; onClick: () => void }> = ({ title, pillar, onClick }) => (
  <div 
    className="relative flex flex-col items-center bg-paper-bg text-mystic-dark p-4 rounded-lg border-2 border-mystic-red shadow-md w-full group cursor-help transition-all hover:scale-105 hover:shadow-xl hover:border-mystic-gold"
    onClick={onClick}
  >
    <span className="text-xs font-bold text-gray-500 mb-2 tracking-widest">{title}</span>
    
    {/* Ten Gods */}
    <div className="text-xs font-medium text-mystic-red mb-1 h-4">{pillar.god}</div>
    
    {/* Stem & Branch */}
    <div className="text-3xl font-bold mb-1 font-serif text-mystic-purple leading-none">{pillar.stem}</div>
    <div className="text-3xl font-bold mb-2 font-serif text-mystic-dark leading-none">{pillar.branch}</div>
    
    {/* Na Yin (Element) */}
    <div className="text-xs font-bold bg-mystic-gold/20 px-2 py-1 rounded text-amber-900 mt-1 w-full text-center border border-mystic-gold/30">
      {pillar.element}
    </div>

    {/* Hover Tooltip: Derivation (Educational) */}
    <div className="absolute bottom-full mb-2 hidden group-hover:block w-56 bg-gray-900/95 text-gray-200 text-xs p-3 rounded-lg z-50 shadow-2xl border border-mystic-gold/50 pointer-events-none backdrop-blur-sm">
       <div className="font-bold mb-1 text-mystic-gold flex items-center">
         <span className="mr-1">💡</span> 推算原理 (Derivation)
       </div>
       <p className="leading-relaxed opacity-90">{pillar.derivation || "由历法推算。"}</p>
       <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900/95"></div>
    </div>

    {/* Click Hint Icon */}
    <div className="absolute top-2 right-2 text-gray-400 opacity-0 group-hover:opacity-100 text-[10px] transition-opacity flex items-center gap-1">
        <span>🔍</span> 详批
    </div>
  </div>
);

const BaziDisplay: React.FC<BaziDisplayProps> = ({ data }) => {
  const [selectedPillar, setSelectedPillar] = useState<{ title: string, pillar: Pillar } | null>(null);

  const handlePillarClick = (title: string, pillar: Pillar) => {
    setSelectedPillar({ title, pillar });
  };

  return (
    <div className="mb-10 animate-fade-in avoid-break">
      <h3 className="text-xl font-bold text-mystic-gold mb-4 border-b border-mystic-gold/30 pb-2 flex flex-col md:flex-row md:justify-between md:items-end gap-2">
        <span>八字命盘 (Four Pillars)</span>
        <div className="text-xs text-gray-400 text-right flex flex-col items-end">
            <span className="block text-gray-500">历法基准: 真太阳时 (晚子时校正)</span>
            <span className="text-mystic-gold font-mono">
                {data.lunarDateStr} <span className="text-gray-500">({data.lunarMonthSize})</span>
            </span>
            {data.solarTerm && (
               <span className="text-green-400/80 font-bold mt-0.5 text-[10px] border border-green-900/30 px-1 rounded bg-green-900/10">
                   {data.solarTerm}
               </span>
            )}
        </div>
      </h3>
      
      <div className="grid grid-cols-4 gap-2 md:gap-4 mb-6">
        <PillarView title="年柱 (Year)" pillar={data.year} onClick={() => handlePillarClick("年柱 (Root)", data.year)} />
        <PillarView title="月柱 (Month)" pillar={data.month} onClick={() => handlePillarClick("月柱 (Shoot)", data.month)} />
        <PillarView title="日柱 (Day)" pillar={data.day} onClick={() => handlePillarClick("日柱 (Self)", data.day)} />
        <PillarView title="时柱 (Hour)" pillar={data.hour} onClick={() => handlePillarClick("时柱 (Fruit)", data.hour)} />
      </div>

      <div className="bg-mystic-purple/20 p-4 rounded-lg border border-mystic-gold/20 avoid-break">
        <h4 className="text-md font-bold text-gray-300 mb-2 flex items-center">
            <span>🌊 大运 (Luck Cycles)</span>
            <span className="ml-2 text-xs text-gray-500 font-normal">(每十年一运)</span>
        </h4>
        <div className="flex flex-wrap gap-2">
          {data.dayun?.map((yun, idx) => (
            <span key={idx} className="px-3 py-1 bg-mystic-dark border border-gray-600 rounded text-sm text-gray-300 hover:border-mystic-gold hover:text-mystic-gold transition-colors cursor-default shadow-sm">
              {yun}
            </span>
          ))}
        </div>
      </div>

      {/* Deep Interpretation Modal */}
      <Modal
        isOpen={!!selectedPillar}
        onClose={() => setSelectedPillar(null)}
        title={`${selectedPillar?.title} 深度解析`}
      >
        <div className="space-y-4">
            <div className="flex items-center space-x-4 border-b border-gray-700 pb-4 bg-black/20 p-4 rounded-lg">
                <div className="bg-paper-bg text-mystic-dark px-4 py-2 rounded font-bold text-3xl font-serif border-2 border-mystic-red shadow-lg">
                    {selectedPillar?.pillar.stem}{selectedPillar?.pillar.branch}
                </div>
                <div>
                    <div className="text-sm text-gray-400">纳音五行: <span className="text-mystic-gold font-bold">{selectedPillar?.pillar.element}</span></div>
                    <div className="text-sm text-gray-400">十神透藏: <span className="text-red-400 font-bold">{selectedPillar?.pillar.god}</span></div>
                </div>
            </div>

            <div>
                <h4 className="text-mystic-gold font-bold mb-2 border-l-4 border-mystic-purple pl-2 flex items-center">
                    {selectedPillar?.title.includes("日柱") ? "📖 钟一鸣《八字真学一柱论命法》" : "📖 命理含义"}
                </h4>
                <div className="text-gray-300 leading-relaxed text-justify whitespace-pre-line bg-black/20 p-5 rounded-lg border border-gray-700 text-sm md:text-base shadow-inner font-serif">
                    {selectedPillar?.pillar.interpretation || "暂无详细解读，请重新生成。"}
                </div>
            </div>

            {selectedPillar?.title.includes("日柱") && (
                <div className="text-xs text-gray-500 mt-4 bg-yellow-900/10 p-3 rounded border border-yellow-900/30 flex gap-2 items-start">
                    <span className="text-lg">💡</span>
                    <p>注：此解读基于钟一鸣先生的“六十甲子独立论命”体系，重点分析日柱干支的独立气场、纳音、神煞以及与月时二柱的刑冲合害关系，可直断婚姻、六亲与流年感应。</p>
                </div>
            )}
        </div>
      </Modal>
    </div>
  );
};

export default BaziDisplay;
