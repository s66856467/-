
import React, { useState } from 'react';
import { AstrologyReport, ZiWeiPalace, ZiWeiStar } from '../types';
import Modal from './Modal';

interface ZiWeiDisplayProps {
  data: AstrologyReport['ziwei'];
  userName: string;
}

// --- Star Definitions Dictionary ---
// A static library of star meanings to ensure users get accurate definitions
// without relying on AI tokens for every single star every time.
const STAR_DICTIONARY: Record<string, string> = {
  // 北斗主星
  '紫微': '【帝王之星】五行属土。代表尊贵、领导力、官运。入命宫主性格忠厚、自尊心强、有统御能力。在官禄宫主掌权。',
  '天机': '【智慧之星】五行属木。代表机智、谋略、变动。入命宫主头脑灵活、反应快、心地善良，但易多愁善感。',
  '太阳': '【官禄之主】五行属火。代表博爱、光明、付出。入命宫主性格豪爽、乐于助人、有威严。女命更有丈夫气概。',
  '武曲': '【财帛之主】五行属金。代表刚毅、决断、财富。入命宫主性格刚强、重义气、办事利落。利于经商或金融。',
  '天同': '【福德之主】五行属水。代表温顺、福气、享乐。入命宫主性格温和、平易近人、不与人争。但也易懒散。',
  '廉贞': '【次桃花星】五行属火。代表复杂、囚杀、交际。入命宫主性格心高气傲、是非分明、善于交际。',
  
  // 南斗主星
  '天府': '【财库之主】五行属土。代表宽厚、包容、储蓄。入命宫主性格稳重、保守、有领导才能，善于守财。',
  '太阴': '【田宅之主】五行属水。代表温柔、母性、不动产。入命宫主性格内向、细腻、重感情。男命多异性缘。',
  '贪狼': '【正桃花星】五行属木/水。代表欲望、才艺、交际。入命宫主多才多艺、性格豪放、喜交际应酬。',
  '巨门': '【暗蔽之星】五行属水。代表口才、是非、研究。入命宫主心思细密、能言善道，但也易惹口舌是非。',
  '天相': '【印鉴之星】五行属水。代表忠诚、辅助、正义。入命宫主性格敦厚、斯文、有同情心，喜打抱不平。',
  '天梁': '【荫庇之星】五行属土。代表长寿、老人、清高。入命宫主老成持重、逢凶化吉、喜照顾他人。',
  '七杀': '【将星】五行属金/火。代表肃杀、冲劲、孤克。入命宫主性格刚烈、急躁、独立自主，喜冒险。',
  '破军': '【耗星】五行属水。代表破坏、创新、变动。入命宫主性格冲动、不喜受束缚、大破大立。',

  // 六吉星
  '文昌': '【科甲之星】主才华、学历、正途功名。',
  '文曲': '【才艺之星】主口才、艺术、异路功名。',
  '左辅': '【助力之星】主圆滑、辅佐、贵人多。',
  '右弼': '【助力之星】主机智、辅佐、异性缘。',
  '天魁': '【阳贵人】主男性贵人、机遇、提拔。',
  '天钺': '【阴贵人】主女性贵人、暗中协助。',

  // 六煞星
  '擎羊': '【刑伤之星】主刚烈、冲动、血光、竞争。',
  '陀罗': '【纠缠之星】主拖延、固执、是非、暗伤。',
  '火星': '【暴躁之星】主急躁、突发、爆发力。',
  '铃星': '【阴火之星】主深沉、记仇、隐忍。',
  '地空': '【空亡之星】主幻想、破财、精神空虚。',
  '地劫': '【劫杀之星】主波折、损失、半途而废。',
  
  // 四化
  '化禄': '【财禄】主赚钱、享受、情缘。',
  '化权': '【权力】主掌权、霸道、升迁。',
  '化科': '【名声】主科甲、名誉、贵人。',
  '化忌': '【波折】主是非、阻碍、亏欠。'
};

const PalaceCard: React.FC<{ 
    palace: ZiWeiPalace; 
    onStarClick: (star: ZiWeiStar) => void;
    onPalaceClick: (palace: ZiWeiPalace) => void;
}> = ({ palace, onStarClick, onPalaceClick }) => {
  const isLifePalace = palace.name.includes('命');
  
  return (
    <div className={`
      relative flex flex-col justify-between p-2 min-h-[140px] border border-gray-700 
      ${isLifePalace ? 'bg-mystic-red/10 border-mystic-red/50 shadow-[0_0_15px_rgba(138,28,28,0.3)]' : 'bg-mystic-dark/50'}
      hover:bg-mystic-purple/20 transition-colors duration-300 group
    `}>
      {/* Header: Location & Name (Clickable for Palace Info) */}
      <div 
        className="flex justify-between items-start mb-2 border-b border-white/5 pb-1 cursor-pointer hover:bg-white/5 rounded transition-colors"
        onClick={() => onPalaceClick(palace)}
        title="点击查看本宫位与三方四正的详细关联解读"
      >
        <span className="text-xs text-gray-500 font-mono border border-gray-700 px-1 rounded">{palace.earthlyBranch}</span>
        <span className={`text-sm font-bold writing-vertical-lr ${isLifePalace ? 'text-mystic-red' : 'text-mystic-gold'}`}>
          {palace.name} <span className="text-[8px] opacity-50 mt-1">ⓘ</span>
        </span>
      </div>

      {/* Stars */}
      <div className="flex-grow flex flex-col gap-1">
        <div className="flex flex-wrap gap-x-2 gap-y-1">
          {palace.majorStars?.map((star, idx) => (
            <button 
                key={idx} 
                onClick={(e) => { e.stopPropagation(); onStarClick(star); }}
                title="点击查看星曜详解"
                className={`
                    font-bold cursor-pointer hover:scale-110 transition-transform
                    ${star.type === 'bad' ? 'text-gray-400 text-xs' : 'text-red-400'}
                    ${isLifePalace ? 'text-sm text-yellow-300 drop-shadow-md' : 'text-xs'}
            `}>
              {star.name}<sub className="text-[9px] opacity-70 ml-px">{star.brightness}</sub>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-x-2 gap-y-1 mt-1">
          {palace.minorStars?.map((star, idx) => (
            <button 
                key={idx} 
                onClick={(e) => { e.stopPropagation(); onStarClick(star); }}
                title="点击查看星曜详解"
                className="text-[10px] text-blue-300/80 hover:text-blue-100 cursor-pointer hover:underline decoration-dotted"
            >
              {star.name}
            </button>
          ))}
        </div>
      </div>

      {/* Palace Description */}
      {palace.description && (
        <div className="mt-2 pt-2 border-t border-gray-800 group-hover:border-gray-600 transition-colors">
             <p className="text-[10px] text-gray-400 leading-tight opacity-80 group-hover:opacity-100 transition-opacity">
                 {palace.description}
             </p>
        </div>
      )}
    </div>
  );
};

const ZiWeiDisplay: React.FC<ZiWeiDisplayProps> = ({ data, userName }) => {
  const [selectedStar, setSelectedStar] = useState<ZiWeiStar | null>(null);
  const [selectedPalace, setSelectedPalace] = useState<ZiWeiPalace | null>(null);

  const positionMap: Record<string, string> = {
    '巳': 'col-start-1 row-start-1',
    '午': 'col-start-2 row-start-1',
    '未': 'col-start-3 row-start-1',
    '申': 'col-start-4 row-start-1',
    '辰': 'col-start-1 row-start-2',
    '酉': 'col-start-4 row-start-2',
    '卯': 'col-start-1 row-start-3',
    '戌': 'col-start-4 row-start-3',
    '寅': 'col-start-1 row-start-4',
    '丑': 'col-start-2 row-start-4',
    '子': 'col-start-3 row-start-4',
    '亥': 'col-start-4 row-start-4',
  };

  const getGridClass = (branch: string) => {
    for (const key in positionMap) {
      if (branch.includes(key)) return positionMap[key];
    }
    return '';
  };

  const handleStarClick = (star: ZiWeiStar) => {
    setSelectedStar(star);
  };
  
  const handlePalaceClick = (palace: ZiWeiPalace) => {
    setSelectedPalace(palace);
  };

  const getStarDefinition = (name: string) => {
    // Handle potential suffixes like "忌", "禄" if attached to name
    const cleanName = name.replace(/[禄权科忌]/g, '');
    return STAR_DICTIONARY[cleanName] || STAR_DICTIONARY[name] || "暂无该星曜的详细释义。";
  };

  return (
    <div className="mb-12 avoid-break">
      <h3 className="text-xl font-bold text-mystic-gold mb-4 border-b border-mystic-gold/30 pb-2 flex items-center justify-between">
        <span>紫微斗数命盘</span>
        <div className="text-xs text-gray-500 font-normal flex gap-4">
            <span>👆 点击星曜看释义</span>
            <span>👆 点击宫名看三方四正关联</span>
        </div>
      </h3>

      {/* Desktop/Tablet View */}
      <div className="hidden md:grid grid-cols-4 grid-rows-4 gap-1 border-2 border-mystic-gold/30 bg-gray-900 p-1 aspect-square max-w-3xl mx-auto shadow-2xl rounded-lg avoid-break">
        {data.palaces?.map((palace, i) => {
          const gridClass = getGridClass(palace.earthlyBranch);
          return (
            <div key={i} className={`${gridClass} h-full w-full`}>
              <PalaceCard palace={palace} onStarClick={handleStarClick} onPalaceClick={handlePalaceClick} />
            </div>
          );
        })}
        
        {/* Center Info Area */}
        <div className="col-start-2 col-span-2 row-start-2 row-span-2 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-mystic-dark text-mystic-gold flex flex-col items-center justify-center p-6 text-center border border-mystic-gold/20 shadow-inner">
          <div className="border-2 border-mystic-red/50 p-6 rounded-full mb-4 bg-black/40">
            <span className="text-4xl">☯</span>
          </div>
          <h2 className="text-3xl font-bold text-white mb-2 font-serif tracking-widest">{userName}</h2>
          <div className="w-24 h-px bg-gradient-to-r from-transparent via-mystic-gold to-transparent mb-4"></div>
          <p className="text-sm font-serif leading-relaxed text-gray-300">
            {data.centerInfo}
          </p>
        </div>
      </div>

      {/* Mobile View */}
      <div className="md:hidden grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="col-span-1 sm:col-span-2 bg-mystic-dark border border-mystic-gold/30 text-mystic-gold p-6 rounded-lg mb-2 text-center shadow-lg">
             <h2 className="text-2xl font-bold text-white mb-2">{userName}</h2>
             <div className="w-full h-px bg-gray-700 my-2"></div>
             <p className="text-sm mt-2 text-gray-300">{data.centerInfo}</p>
        </div>
        {data.palaces?.map((palace, i) => (
            <PalaceCard key={i} palace={palace} onStarClick={handleStarClick} onPalaceClick={handlePalaceClick} />
        ))}
      </div>

      {/* Star Details Modal */}
      <Modal 
        isOpen={!!selectedStar} 
        onClose={() => setSelectedStar(null)}
        title={`星曜详解: ${selectedStar?.name}`}
      >
        <div className="space-y-4">
            <div className="flex items-center space-x-2 mb-4">
                <span className={`px-3 py-1 rounded text-sm font-bold ${
                    selectedStar?.type === 'major' ? 'bg-red-900/50 text-red-200' : 'bg-blue-900/50 text-blue-200'
                }`}>
                    {selectedStar?.type === 'major' ? '主星' : '辅星/煞星'}
                </span>
                {selectedStar?.brightness && (
                     <span className="px-3 py-1 rounded text-sm bg-gray-700 text-gray-300">
                        庙旺利陷: {selectedStar.brightness}
                     </span>
                )}
            </div>

            <div>
                <h4 className="text-mystic-gold font-bold mb-2 border-l-4 border-mystic-purple pl-2">基本释义</h4>
                <p className="text-gray-300">
                    {selectedStar ? getStarDefinition(selectedStar.name) : ''}
                </p>
            </div>
            
            <div className="bg-gray-800/50 p-4 rounded-lg text-sm text-gray-400 mt-4">
                <p>注：星曜含义需结合宫位（命宫、财帛等）及三方四正综合判断。此处仅为该星曜的本义。</p>
            </div>
        </div>
      </Modal>

      {/* Palace Relationship Modal */}
      <Modal 
        isOpen={!!selectedPalace} 
        onClose={() => setSelectedPalace(null)}
        title={`宫位详解: ${selectedPalace?.name} (${selectedPalace?.earthlyBranch}宫)`}
      >
        <div className="space-y-6">
            <div>
                <h4 className="text-mystic-gold font-bold mb-2 border-l-4 border-mystic-purple pl-2">本宫概况</h4>
                <p className="text-gray-300 leading-relaxed">
                   {selectedPalace?.description || "暂无描述"}
                </p>
            </div>

            <div className="bg-black/30 p-5 rounded-lg border border-gray-700">
                <h4 className="text-green-400 font-bold mb-3 flex items-center">
                    <span className="mr-2">🔄</span> 三方四正关联性深度解析
                </h4>
                <p className="text-gray-300 text-sm leading-relaxed text-justify">
                   {selectedPalace?.relationshipAnalysis || "暂无关联分析数据。建议您重新排盘以获取最新算法生成的深度解读。"}
                </p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs text-gray-500">
                <div className="bg-gray-800/50 p-3 rounded">
                    <span className="block font-bold text-gray-400 mb-1">三合宫 (Triangular)</span>
                    <span className="block">影响本宫运势的长久发展和潜在助力。</span>
                </div>
                <div className="bg-gray-800/50 p-3 rounded">
                     <span className="block font-bold text-gray-400 mb-1">对宫 (Opposite)</span>
                     <span className="block">直接冲击或照耀本宫，代表外在环境或迁移变动。</span>
                </div>
            </div>
        </div>
      </Modal>
    </div>
  );
};

export default ZiWeiDisplay;
