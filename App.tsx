import React, { useState } from 'react';
import InputForm from './components/InputForm';
import BaziDisplay from './components/BaziDisplay';
import ZiWeiDisplay from './components/ZiWeiDisplay';
import AnalysisSection from './components/AnalysisSection';
import ChatSection from './components/ChatSection';
import AdminDashboard from './components/AdminDashboard';
import { generateAstrologyReport } from './services/geminiService';
import { saveRecord } from './services/storageService';
import { AstrologyReport, UserProfile } from './types';

const App: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<AstrologyReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [showAdmin, setShowAdmin] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const handleFormSubmit = async (profile: UserProfile) => {
    setLoading(true);
    setError(null);
    setUserProfile(profile);
    
    // Save record to local storage
    saveRecord(profile);
    
    try {
      const data = await generateAstrologyReport(profile);
      setReport(data);
    } catch (err) {
      setError("无法生成报告，请检查网络或稍后再试。");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setReport(null);
    setUserProfile(null);
  };

  const generatePDF = () => {
    setIsGeneratingPDF(true);
    const element = document.getElementById('report-container');
    
    if (element && window['html2pdf']) {
      const opt = {
        margin:       [10, 10, 10, 10],
        filename:     `命理罗盘_报告_${userProfile?.name || 'user'}.pdf`,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true, logging: false, backgroundColor: '#1a1025' },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };

      // @ts-ignore
      window['html2pdf']().set(opt).from(element).save().then(() => {
        setIsGeneratingPDF(false);
      }).catch((err: any) => {
        console.error("PDF Generation failed", err);
        setIsGeneratingPDF(false);
      });
    } else {
      console.error("html2pdf library not found or element missing");
      setIsGeneratingPDF(false);
    }
  };

  return (
    <div className="min-h-screen bg-mystic-dark bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] text-white pb-20">
      {/* Header */}
      <header className="py-8 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 to-mystic-dark z-0"></div>
        <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-mystic-gold to-amber-600 font-serif relative z-10 mb-2">
          命理罗盘
        </h1>
        <p className="text-gray-400 text-sm md:text-base relative z-10 tracking-widest">
          DESTINY COMPASS • 探索九紫离火运势
        </p>
      </header>

      <main className="container mx-auto px-4 max-w-5xl relative z-10">
        
        {!report && (
          <div className="mt-8 flex flex-col items-center animate-fade-in">
            <div className="text-center mb-8 max-w-2xl text-gray-300 leading-relaxed">
              <p className="mb-4">
                本系统结合<span className="text-mystic-gold">子平八字</span>与<span className="text-mystic-purple">紫微斗数</span>，
                为您精准排盘。
              </p>
              <p>
                特别针对2024年开启的<span className="text-red-400 font-bold">九紫离火大运</span>进行深度解析，
                助您趋吉避凶，顺势而为。
              </p>
            </div>
            <InputForm onSubmit={handleFormSubmit} isLoading={loading} />
            {error && (
              <div className="mt-4 p-4 bg-red-900/50 text-red-200 rounded border border-red-700">
                {error}
              </div>
            )}
          </div>
        )}

        {report && userProfile && (
          <div className="mt-4 animate-fade-in">
            <div className="flex justify-between items-center mb-6">
                <button 
                    onClick={reset}
                    className="px-4 py-2 text-sm text-gray-400 hover:text-white flex items-center transition-colors"
                >
                    ← 返回重新输入
                </button>
                
                <button 
                    onClick={generatePDF}
                    disabled={isGeneratingPDF}
                    className="px-6 py-2 bg-gradient-to-r from-blue-600 to-cyan-700 hover:from-blue-500 hover:to-cyan-600 text-white rounded shadow-lg flex items-center gap-2 transition-all disabled:opacity-50"
                >
                    {isGeneratingPDF ? (
                        <span className="flex items-center">
                             <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            正在生成 PDF...
                        </span>
                    ) : (
                        <>
                           <span>📄</span> 下载命盘报告 (PDF)
                        </>
                    )}
                </button>
            </div>

            {/* Wrap the content to be printed in a specific ID */}
            <div id="report-container" className="bg-mystic-dark p-2 md:p-6 rounded-xl">
                <div className="text-center mb-8 border-b border-gray-800 pb-4">
                    <h2 className="text-2xl font-bold text-mystic-gold">{userProfile.name} 的命理报告</h2>
                    <p className="text-gray-400 text-sm mt-2">
                        公历: {userProfile.birthDate} {userProfile.birthTime} | {userProfile.birthPlace}
                    </p>
                </div>
                
                <div className="space-y-12">
                  <BaziDisplay data={report.bazi} />
                  <ZiWeiDisplay data={report.ziwei} userName={userProfile.name} />
                  <AnalysisSection data={report} />
                </div>
            </div>
            
            {/* Chat Interface - Outside of PDF Report Container */}
            <ChatSection report={report} profile={userProfile} />

            <div className="mt-16 text-center text-gray-600 text-xs">
              <p>命理仅供参考，命运掌握在自己手中。</p>
            </div>
          </div>
        )}

      </main>

      {/* Footer / Admin Access */}
      <footer className="fixed bottom-0 w-full py-2 bg-black/80 backdrop-blur text-center z-40 border-t border-gray-800">
         <div className="flex justify-center items-center gap-4">
            <span className="text-xs text-gray-600">Powered by Gemini AI</span>
            <button 
              onClick={() => setShowAdmin(true)}
              className="text-xs text-gray-700 hover:text-mystic-gold transition-colors"
            >
              Admin
            </button>
         </div>
      </footer>

      {/* Admin Modal */}
      {showAdmin && <AdminDashboard onClose={() => setShowAdmin(false)} />}
    </div>
  );
};

export default App;