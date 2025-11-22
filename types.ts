
export enum Gender {
  MALE = '男',
  FEMALE = '女'
}

export interface UserProfile {
  name: string;
  birthDate: string;
  birthTime: string;
  gender: Gender;
  birthPlace: string;
}

export interface UserRecord extends UserProfile {
  id: string;
  createdAt: string;
}

export interface Pillar {
  stem: string;
  branch: string;
  element?: string; // Na Yin (e.g., Sea Gold)
  god?: string; // Ten Gods
  derivation?: string; // How it was calculated (Educational, e.g., Wu Hu Dun)
  interpretation?: string; // Meaning (AI Generated, e.g., One Pillar Destiny Analysis)
}

export interface BaziChart {
  year: Pillar;
  month: Pillar;
  day: Pillar;
  hour: Pillar;
  dayun: string[]; // Luck cycles
  lunarDateStr: string; // For verification
  solarTerm: string; // e.g. 冬至
  lunarMonthSize: string; // e.g. 大 or 小
}

export interface ZiWeiStar {
  name: string;
  brightness?: string; // Miao, Wang, De, Xian etc.
  type: 'major' | 'minor' | 'bad' | 'other';
  explanation?: string; // Detailed meaning of the star
}

export interface ZiWeiPalace {
  index: number; // 0-11 position
  earthlyBranch: string; // Zi, Chou, Yin, etc.
  name: string; // Life, Wealth, etc.
  majorStars: ZiWeiStar[];
  minorStars: ZiWeiStar[];
  description: string; // Short description
  relationshipAnalysis?: string; // Deep dive into Three Parties and Four Corrects
}

export interface YearlyForecast {
  year: string;
  content: string;
  rating: string; // e.g. 吉, 平, 凶
}

export interface Period9Advice {
  overview: string;
  yearly_timeline: YearlyForecast[]; // Detailed yearly breakdown
  career: string;
  wealth: string;
  health: string;
  actionable_tips: string[];
  warnings: string[];
}

export interface AstrologyReport {
  bazi: BaziChart;
  ziwei: {
    palaces: ZiWeiPalace[];
    centerInfo: string;
  };
  interpretation: {
    personality: string;
    past_events: YearlyForecast[]; // Changed from string to array for Table display
    family_wealth_deep_dive: string; 
    career_wealth: string;
    marriage_love: string;
    health_analysis: string;
  };
  period9: Period9Advice;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}
