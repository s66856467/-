
import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, AstrologyReport } from "../types";
import { Solar, Lunar, LunarYear } from "lunar-javascript";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY environment variable is not set");
  }
  return new GoogleGenAI({ apiKey });
};

// --- Educational Derivation Logic (Tuiles) ---

const getYearDerivation = (lunarYear: number) => {
  return "年柱由农历年份决定。立春为岁首，立春前属上一年，立春后属下一年。";
};

const getMonthDerivation = (yearStem: string) => {
  const poem: Record<string, string> = {
    "甲": "甲己之年丙作首 (五虎遁：甲己年起丙寅月)",
    "己": "甲己之年丙作首 (五虎遁：甲己年起丙寅月)",
    "乙": "乙庚之岁戊为头 (五虎遁：乙庚年起戊寅月)",
    "庚": "乙庚之岁戊为头 (五虎遁：乙庚年起戊寅月)",
    "丙": "丙辛之岁寻庚上 (五虎遁：丙辛年起庚寅月)",
    "辛": "丙辛之岁寻庚上 (五虎遁：丙辛年起庚寅月)",
    "丁": "丁壬壬位顺行流 (五虎遁：丁壬年起壬寅月)",
    "壬": "丁壬壬位顺行流 (五虎遁：丁壬年起壬寅月)",
    "戊": "戊癸月何发？甲寅好追求 (五虎遁：戊癸年起甲寅月)",
    "癸": "戊癸月何发？甲寅好追求 (五虎遁：戊癸年起甲寅月)",
  };
  return poem[yearStem] || "根据年干通过五虎遁元法推算。";
};

const getDayDerivation = () => {
  return "日柱由万年历推算，六十甲子循环。每日23点（晚子时）交接日柱。";
};

const getHourDerivation = (dayStem: string) => {
  const poem: Record<string, string> = {
    "甲": "甲己还加甲 (五鼠遁：甲己日起甲子时)",
    "己": "甲己还加甲 (五鼠遁：甲己日起甲子时)",
    "乙": "乙庚丙作初 (五鼠遁：乙庚日起丙子时)",
    "庚": "乙庚丙作初 (五鼠遁：乙庚日起丙子时)",
    "丙": "丙辛从戊起 (五鼠遁：丙辛日起戊子时)",
    "辛": "丙辛从戊起 (五鼠遁：丙辛日起戊子时)",
    "丁": "丁壬庚子居 (五鼠遁：丁壬日起庚子时)",
    "壬": "丁壬庚子居 (五鼠遁：丁壬日起庚子时)",
    "戊": "戊癸何方发？壬子是真途 (五鼠遁：戊癸日起壬子时)",
    "癸": "戊癸何方发？壬子是真途 (五鼠遁：戊癸日起壬子时)",
  };
  return poem[dayStem] || "根据日干通过五鼠遁元法推算。";
};

/**
 * Calculates the Four Pillars (Bazi) AND Na Yin using the lunar-javascript library.
 */
const calculatePreciseBazi = (dateStr: string, timeStr: string) => {
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hour, minute] = timeStr.split(':').map(Number);

  // Create Solar object (User Input is Gregorian/Solar)
  const solar = Solar.fromYmdHms(year, month, day, hour, minute, 0);
  const lunar = solar.getLunar();
  const bazi = lunar.getEightChar();
  
  // CRITICAL: Enable Late Zi Hour handling (Sect 2)
  // This ensures that 23:00-24:00 is counted as the NEXT day's Zi hour, consistent with strict Bazi.
  bazi.setSect(2);

  // Calculate Solar Term (Jie Qi) for verification
  // The Month Pillar is defined by Solar Terms (Jie), not just Lunar months.
  const currentJieQi = lunar.getJieQi();
  const prevJieQi = lunar.getPrevJieQi(true);
  
  // Calculate Lunar Month Size (Big/Small)
  let isBigMonth = true;
  try {
      const ly = LunarYear.fromYear(lunar.getYear());
      const months = ly.getMonths();
      const m = months.find(item => item.getMonth() === lunar.getMonth() && item.isLeap() === lunar.isLeap());
      if (m) {
          isBigMonth = m.getDayCount() === 30;
      }
  } catch (e) {
      console.warn("Lunar month size calculation warning:", e);
  }

  const monthSizeLabel = isBigMonth ? "大" : "小";

  // Format Solar Term string
  const solarTermStr = currentJieQi 
    ? `今日交节: ${currentJieQi}` 
    : `上个节气: ${prevJieQi.getName()} (公历${prevJieQi.getSolar().toYmd()})`;

  // Derivations
  const yearDeriv = getYearDerivation(lunar.getYear());
  const monthDeriv = getMonthDerivation(bazi.getYearGan());
  const dayDeriv = getDayDerivation();
  const hourDeriv = getHourDerivation(bazi.getDayGan());

  // Helper to structure the pillar data
  const createPillar = (stem: string, branch: string, naYin: string, derivation: string) => ({
    stem,
    branch,
    element: naYin,
    derivation
  });

  return {
    year: createPillar(bazi.getYearGan(), bazi.getYearZhi(), bazi.getYearNaYin(), yearDeriv),
    month: createPillar(bazi.getMonthGan(), bazi.getMonthZhi(), bazi.getMonthNaYin(), monthDeriv),
    day: createPillar(bazi.getDayGan(), bazi.getDayZhi(), bazi.getDayNaYin(), dayDeriv),
    hour: createPillar(bazi.getTimeGan(), bazi.getTimeZhi(), bazi.getTimeNaYin(), hourDeriv),
    lunarStr: lunar.toString(), // e.g., 二〇二三年六月十四
    lunarMonthSize: monthSizeLabel,
    solarTerm: solarTermStr,
    fullText: `${bazi.getYear()} ${bazi.getMonth()} ${bazi.getDay()} ${bazi.getTime()}`
  };
};

export const generateAstrologyReport = async (profile: UserProfile): Promise<AstrologyReport> => {
  const ai = getClient();
  const preciseBazi = calculatePreciseBazi(profile.birthDate, profile.birthTime);
  
  // Calculate the past 10 years range dynamically based on CURRENT system time
  const currentYear = new Date().getFullYear();
  const startYear = currentYear - 10;
  const endYear = currentYear - 1;

  console.log("Calculated Bazi (Client-Side):", preciseBazi.fullText);

  const prompt = `
    你是一位精通中国传统命理的易学大师，特别是**钟一鸣先生的《八字真学一柱论命法》**。请根据用户的出生信息，进行专业的排盘和深度解读。

    【用户信息】
    姓名: ${profile.name}
    性别: ${profile.gender}
    公历出生时间: ${profile.birthDate} ${profile.birthTime}
    出生地点: ${profile.birthPlace}

    *** 核心数据 (已基于真太阳时与节气计算) ***
    年柱: ${preciseBazi.year.stem}${preciseBazi.year.branch} (纳音: ${preciseBazi.year.element})
    月柱: ${preciseBazi.month.stem}${preciseBazi.month.branch} (纳音: ${preciseBazi.month.element})
    日柱: ${preciseBazi.day.stem}${preciseBazi.day.branch} (纳音: ${preciseBazi.day.element})
    时柱: ${preciseBazi.hour.stem}${preciseBazi.hour.branch} (纳音: ${preciseBazi.hour.element})
    
    农历参考: ${preciseBazi.lunarStr} (${preciseBazi.lunarMonthSize}月)
    节气参考: ${preciseBazi.solarTerm}

    【论命心法：钟一鸣一柱论命法】
    1. **日柱为主轴**: 日干支为人生定数之命，其余五十九组干支相互相关。分析时必须以【日柱】为核心。
    2. **四柱定义**: 年柱为空间（祖上），月柱为时间（父母/提纲），日主为命数（自己/配偶），时柱为现象（子女/归宿）。
    3. **交互关系 (重中之重)**: 
       - 必须分析日支（夫妻宫）与月支、时支的**刑、冲、会、合、害**。例如：日支冲月支（冲提纲），离祖之命；日支合时支，晚运如何。
       - 关注**纳音五行**的生克。
       - 关注**空亡**（甲子旬中戌亥空...等）。日柱落空亡或日柱之禄落空亡的影响。
       - 关注**十二长生**状态（如日神坐沐浴、坐墓库）。
    4. **具体断语风格**: 请模仿钟氏风格，如“妻禄逢空”、“日神坐财禄”、“夫宫三合财局”、“食神坐长生”等术语。

    【任务要求】
    1. **八字结构**: 标注十神，计算大运。
    2. **日柱深度解读 (bazi.day.interpretation)**:
       - **必须**应用一柱论命法。
       - 分析日柱干支的独立吉凶。
       - 分析日支藏干对命主性格、六亲（特别是配偶、父母）的影响。
       - 结合日柱在旬首的空亡，判断缘分深浅。
       - **婚姻断语**: 直断婚姻顺逆（如：因日支冲月支，婆媳不和；因夫星坐绝，夫缘薄等）。
    3. **紫微斗数**: 完整排盘，每宫生成精炼断语及三方四正分析。
    4. **前事推演**: 从 ${startYear}年 到 ${endYear}年，逐年列出流年吉凶和事件（表格形式）。
    5. **九紫离火运 (2024-2043)**: 详批未来运势。

    【吉凶评级标准】
    - 所有涉及“吉凶”、“rating”的字段，**必须**仅从以下五个词汇中选择：['大吉', '吉', '平', '凶', '大凶']。

    【输出要求】
    - 严格 JSON 格式。
    - 语言：简体中文。
  `;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      bazi: {
        type: Type.OBJECT,
        properties: {
          year: { type: Type.OBJECT, properties: { stem: { type: Type.STRING }, branch: { type: Type.STRING }, element: { type: Type.STRING }, god: { type: Type.STRING }, interpretation: { type: Type.STRING, description: "年柱代表祖上、根基，一柱论命简析" } } },
          month: { type: Type.OBJECT, properties: { stem: { type: Type.STRING }, branch: { type: Type.STRING }, element: { type: Type.STRING }, god: { type: Type.STRING }, interpretation: { type: Type.STRING, description: "月柱代表父母、提纲，一柱论命简析" } } },
          day: { type: Type.OBJECT, properties: { stem: { type: Type.STRING }, branch: { type: Type.STRING }, element: { type: Type.STRING }, god: { type: Type.STRING }, interpretation: { type: Type.STRING, description: "【核心】钟一鸣一柱论命法深度详批：日柱特性、婚姻成败、六亲缘分、纳音气化、空亡影响" } } },
          hour: { type: Type.OBJECT, properties: { stem: { type: Type.STRING }, branch: { type: Type.STRING }, element: { type: Type.STRING }, god: { type: Type.STRING }, interpretation: { type: Type.STRING, description: "时柱代表子女、归宿，一柱论命简析" } } },
          dayun: { type: Type.ARRAY, items: { type: Type.STRING } },
          lunarDateStr: { type: Type.STRING },
          solarTerm: { type: Type.STRING },
          lunarMonthSize: { type: Type.STRING }
        }
      },
      ziwei: {
        type: Type.OBJECT,
        properties: {
          centerInfo: { type: Type.STRING },
          palaces: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                index: { type: Type.INTEGER },
                earthlyBranch: { type: Type.STRING },
                name: { type: Type.STRING },
                majorStars: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: { type: Type.STRING }, brightness: { type: Type.STRING }, type: { type: Type.STRING } } } },
                minorStars: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: { type: Type.STRING }, brightness: { type: Type.STRING }, type: { type: Type.STRING } } } },
                description: { type: Type.STRING },
                relationshipAnalysis: { type: Type.STRING }
              }
            }
          }
        }
      },
      interpretation: {
        type: Type.OBJECT,
        properties: {
          personality: { type: Type.STRING },
          past_events: { 
             type: Type.ARRAY,
             items: {
                type: Type.OBJECT,
                properties: {
                    year: { type: Type.STRING },
                    content: { type: Type.STRING },
                    rating: { type: Type.STRING, description: "必须是：大吉, 吉, 平, 凶, 大凶" }
                }
             }
          },
          family_wealth_deep_dive: { type: Type.STRING },
          career_wealth: { type: Type.STRING },
          marriage_love: { type: Type.STRING },
          health_analysis: { type: Type.STRING }
        }
      },
      period9: {
        type: Type.OBJECT,
        properties: {
          overview: { type: Type.STRING },
          yearly_timeline: {
             type: Type.ARRAY,
             items: {
                type: Type.OBJECT,
                properties: {
                    year: { type: Type.STRING },
                    content: { type: Type.STRING },
                    rating: { type: Type.STRING, description: "必须是：大吉, 吉, 平, 凶, 大凶" }
                }
             }
          },
          career: { type: Type.STRING },
          wealth: { type: Type.STRING },
          health: { type: Type.STRING },
          actionable_tips: { type: Type.ARRAY, items: { type: Type.STRING } },
          warnings: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
      }
    },
    required: ["bazi", "ziwei", "interpretation", "period9"]
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
        temperature: 0.7,
      },
    });

    if (response.text) {
      const result = JSON.parse(response.text) as AstrologyReport;
      
      // --- Defensive Data Sanitization ---
      if (!result.bazi.dayun) result.bazi.dayun = [];
      if (!result.ziwei) {
          // @ts-ignore
          result.ziwei = { palaces: [], centerInfo: "No Data" };
      }
      if (!result.ziwei.palaces) result.ziwei.palaces = [];
      result.ziwei.palaces.forEach(p => {
          if (!p.majorStars) p.majorStars = [];
          if (!p.minorStars) p.minorStars = [];
      });
      if (!result.interpretation.past_events) result.interpretation.past_events = [];
      if (!result.period9.yearly_timeline) result.period9.yearly_timeline = [];
      if (!result.period9.actionable_tips) result.period9.actionable_tips = [];
      if (!result.period9.warnings) result.period9.warnings = [];
      
      // Inject the precise calculation data from client side
      if(result.bazi) {
        result.bazi.lunarDateStr = preciseBazi.lunarStr;
        result.bazi.solarTerm = preciseBazi.solarTerm;
        result.bazi.lunarMonthSize = preciseBazi.lunarMonthSize;
        // Inject derivations
        result.bazi.year.derivation = preciseBazi.year.derivation;
        result.bazi.month.derivation = preciseBazi.month.derivation;
        result.bazi.day.derivation = preciseBazi.day.derivation;
        result.bazi.hour.derivation = preciseBazi.hour.derivation;
      }
      return result;
    } else {
      throw new Error("No response content generated.");
    }
  } catch (error) {
    console.error("Astrology generation failed:", error);
    throw error;
  }
};

export const chatWithAstrologist = async (
  userQuestion: string, 
  reportContext: AstrologyReport, 
  profile: UserProfile
): Promise<string> => {
  const ai = getClient();
  
  const contextPrompt = `
    你现在是用户的私人命理顾问。用户已经进行了一次完整的命理排盘（八字+紫微斗数）。
    
    用户的八字: ${reportContext.bazi.year.stem}${reportContext.bazi.year.branch} | ${reportContext.bazi.month.stem}${reportContext.bazi.month.branch} | ${reportContext.bazi.day.stem}${reportContext.bazi.day.branch} | ${reportContext.bazi.hour.stem}${reportContext.bazi.hour.branch}
    
    **日柱深度解读（依据钟一鸣一柱论命法）**:
    ${reportContext.bazi.day.interpretation}
    
    用户问题: "${userQuestion}"
    
    请结合上述日柱分析、紫微斗数信息以及钟一鸣的理论，回答用户问题。回答要直截了当，有理有据。
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contextPrompt,
    });
    return response.text || "抱歉，我无法解读此问题。";
  } catch (error) {
    console.error("Chat failed:", error);
    return "网络连接异常，请稍后再试。";
  }
};
