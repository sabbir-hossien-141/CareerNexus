import React, { useState, useEffect } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  FileSearch,
  Target,
  Compass,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  ArrowRight,
  User,
  RefreshCw,
  Clock,
  Layers,
  Award,
  BookOpen,
  ChevronRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  aiService,
  ChatMessage,
  CvAnalysisResult,
  SkillGapResult,
  CareerRoadmapResult,
} from '../../services/aiService';

type ActiveTab = 'chat' | 'cv-analysis' | 'skill-gap' | 'roadmap';

const TARGET_ROLE_OPTIONS = [
  'Associate Full-Stack Software Engineer',
  'Frontend Developer',
  'Backend & Cloud Engineer',
  'AI Solutions & Full-Stack Engineer',
];

export const AICareerBot: React.FC<{ onNavigate: (screen: string) => void }> = ({ onNavigate }) => {
  const { studentProfile, skills } = useApp();

  const [activeTab, setActiveTab] = useState<ActiveTab>('chat');

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'assistant',
      text: `Hello ${studentProfile?.name || 'Alex'}! I am your CareerNexus AI Advisor. Grounded in your academic records, technical portfolio, and career goals, how can I assist your career progression today?`,
      timestamp: 'Just now',
      engine: 'CareerNexus AI Advisory System',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  // CV Analysis State
  const [cvAnalysis, setCvAnalysis] = useState<CvAnalysisResult | null>(null);
  const [isCvLoading, setIsCvLoading] = useState(false);
  const [cvError, setCvError] = useState<string | null>(null);

  // Skill Gap State
  const [selectedRole, setSelectedRole] = useState<string>(
    studentProfile?.targetRole || 'Associate Full-Stack Software Engineer'
  );
  const [skillGap, setSkillGap] = useState<SkillGapResult | null>(null);
  const [isGapLoading, setIsGapLoading] = useState(false);
  const [gapError, setGapError] = useState<string | null>(null);

  // Career Roadmap State
  const [roadmapRole, setRoadmapRole] = useState<string>(
    studentProfile?.targetRole || 'Associate Full-Stack Software Engineer'
  );
  const [roadmapMonths, setRoadmapMonths] = useState<number>(6);
  const [roadmap, setRoadmap] = useState<CareerRoadmapResult | null>(null);
  const [isRoadmapLoading, setIsRoadmapLoading] = useState(false);
  const [roadmapError, setRoadmapError] = useState<string | null>(null);

  // Ensure demo token exists in local storage
  useEffect(() => {
    if (!localStorage.getItem('careernexus_token')) {
      const demoToken = 'demo-jwt-student-token';
      localStorage.setItem('careernexus_token', demoToken);
    }
  }, []);

  // Send Chat message
  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isChatLoading) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsChatLoading(true);
    setChatError(null);

    try {
      const historyPayload = messages.slice(-6).map((m) => ({
        role: (m.sender === 'user' ? 'user' : 'model') as 'user' | 'model',
        text: m.text,
      }));

      const res = await aiService.sendChat(text.trim(), historyPayload);

      const botMsg: ChatMessage = {
        id: `b_${Date.now()}`,
        sender: 'assistant',
        text: res.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedAction: res.suggestedAction,
        isDemo: res.isDemo,
        engine: res.engine,
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      console.error('Chat error:', err);
      setChatError('Failed to generate response. Please try again or check your connectivity.');
    } finally {
      setIsChatLoading(false);
    }
  };

  // Fetch CV Analysis
  const loadCvAnalysis = async () => {
    setIsCvLoading(true);
    setCvError(null);
    try {
      const data = await aiService.getCvAnalysis();
      setCvAnalysis(data);
    } catch (err: any) {
      console.error('CV analysis error:', err);
      setCvError('Unable to complete CV audit. Please verify your profile details and retry.');
    } finally {
      setIsCvLoading(false);
    }
  };

  // Fetch Skill-Gap
  const loadSkillGap = async (roleToAnalyze: string = selectedRole) => {
    setIsGapLoading(true);
    setGapError(null);
    try {
      const data = await aiService.getSkillGap(roleToAnalyze);
      setSkillGap(data);
    } catch (err: any) {
      console.error('Skill gap error:', err);
      setGapError('Failed to calculate skill gap. Please try again.');
    } finally {
      setIsGapLoading(false);
    }
  };

  // Fetch Career Roadmap
  const loadCareerRoadmap = async (role: string = roadmapRole, months: number = roadmapMonths) => {
    setIsRoadmapLoading(true);
    setRoadmapError(null);
    try {
      const data = await aiService.getCareerRoadmap(role, months);
      setRoadmap(data);
    } catch (err: any) {
      console.error('Roadmap error:', err);
      setRoadmapError('Unable to generate career progression roadmap. Please retry.');
    } finally {
      setIsRoadmapLoading(false);
    }
  };

  // Auto-trigger analysis when entering tabs if not loaded
  useEffect(() => {
    if (activeTab === 'cv-analysis' && !cvAnalysis && !isCvLoading) {
      loadCvAnalysis();
    } else if (activeTab === 'skill-gap' && !skillGap && !isGapLoading) {
      loadSkillGap(selectedRole);
    } else if (activeTab === 'roadmap' && !roadmap && !isRoadmapLoading) {
      loadCareerRoadmap(roadmapRole, roadmapMonths);
    }
  }, [activeTab]);

  return (
    <div className="space-y-6">
      {/* Header & Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-700 text-white flex items-center justify-center shadow-xs">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                UI-07 AI Career Assistant &amp; Advisor
              </h1>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase bg-blue-100 text-blue-800">
                FR-12 ~ FR-15
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Personalized career guidance, resume critique, skill benchmarking, and progression roadmaps.
            </p>
          </div>
        </div>

        {/* Advisory Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 text-xs">
          <ShieldCheck className="w-4 h-4 text-blue-600" />
          <span>Strict Privacy &amp; Advisory Boundary</span>
        </div>
      </div>

      {/* Advisory & Governance Banner */}
      <div className="p-3.5 rounded-xl bg-blue-50/80 border border-blue-200 text-xs text-blue-900 flex items-start gap-2.5">
        <Lightbulb className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <span className="font-bold text-blue-950">Advisory Governance Rules (FR-12 ~ FR-15):</span>
          <p className="text-[11px] text-blue-800 leading-relaxed">
            All AI outputs are strictly advisory recommendations for self-development. The AI engine does not guarantee employment or compensation and will never automatically mutate your official student profile records without your direct action.
          </p>
        </div>
      </div>

      {/* 4 Feature Tabs */}
      <div className="flex border-b border-slate-200 gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'chat'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Bot className="w-4 h-4" />
          <span>AI Career Advisor</span>
        </button>

        <button
          onClick={() => setActiveTab('cv-analysis')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'cv-analysis'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileSearch className="w-4 h-4" />
          <span>CV &amp; Resume Analysis</span>
        </button>

        <button
          onClick={() => setActiveTab('skill-gap')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'skill-gap'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Target className="w-4 h-4" />
          <span>Skill-Gap Report</span>
        </button>

        <button
          onClick={() => setActiveTab('roadmap')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'roadmap'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Career Progression Roadmap</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: AI CAREER ADVISOR (CHAT)                                          */}
      {/* ========================================================================= */}
      {activeTab === 'chat' && (
        <div className="space-y-4">
          {/* Quick Prompt Chips */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button
              onClick={() => handleSendMessage('Perform an automated CV review and critique my summary')}
              className="p-3 rounded-xl bg-white border border-slate-200 hover:border-blue-300 text-left transition-colors cursor-pointer group shadow-2xs"
            >
              <FileSearch className="w-4 h-4 text-blue-600 mb-1.5" />
              <span className="font-bold text-xs text-slate-900 block group-hover:text-blue-700">
                CV Critique
              </span>
              <span className="text-[10px] text-slate-400">Action verb &amp; metrics audit</span>
            </button>

            <button
              onClick={() => handleSendMessage('Calculate my skill-gap for target full-stack engineer roles')}
              className="p-3 rounded-xl bg-white border border-slate-200 hover:border-blue-300 text-left transition-colors cursor-pointer group shadow-2xs"
            >
              <Target className="w-4 h-4 text-emerald-600 mb-1.5" />
              <span className="font-bold text-xs text-slate-900 block group-hover:text-blue-700">
                Skill-Gap Analysis
              </span>
              <span className="text-[10px] text-slate-400">Identify missing competencies</span>
            </button>

            <button
              onClick={() => handleSendMessage('Generate a 3-month career roadmap to land my first engineering job')}
              className="p-3 rounded-xl bg-white border border-slate-200 hover:border-blue-300 text-left transition-colors cursor-pointer group shadow-2xs"
            >
              <Compass className="w-4 h-4 text-amber-600 mb-1.5" />
              <span className="font-bold text-xs text-slate-900 block group-hover:text-blue-700">
                Career Roadmap
              </span>
              <span className="text-[10px] text-slate-400">Step-by-step milestones</span>
            </button>

            <button
              onClick={() => handleSendMessage('What interview strategies do you recommend for live technical rounds?')}
              className="p-3 rounded-xl bg-white border border-slate-200 hover:border-blue-300 text-left transition-colors cursor-pointer group shadow-2xs"
            >
              <Sparkles className="w-4 h-4 text-purple-600 mb-1.5" />
              <span className="font-bold text-xs text-slate-900 block group-hover:text-blue-700">
                Interview Prep
              </span>
              <span className="text-[10px] text-slate-400">STAR framework &amp; architecture</span>
            </button>
          </div>

          {/* Chat Stream Window */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col h-[520px]">
            {/* Messages Thread */}
            <div className="flex-1 p-5 overflow-y-auto space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${
                    msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                      msg.sender === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-900 text-blue-400 border border-slate-800'
                    }`}
                  >
                    {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>

                  <div
                    className={`max-w-xl rounded-2xl p-4 text-xs leading-relaxed space-y-2 ${
                      msg.sender === 'user'
                        ? 'bg-blue-600 text-white rounded-tr-none'
                        : 'bg-slate-50 border border-slate-200 text-slate-800 rounded-tl-none'
                    }`}
                  >
                    <div className="whitespace-pre-line">{msg.text}</div>

                    {msg.suggestedAction && (
                      <div className="pt-2 border-t border-slate-200/60">
                        <button
                          onClick={() => onNavigate(msg.suggestedAction!.screen)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-semibold text-[11px] shadow-xs cursor-pointer transition-colors"
                        >
                          <span>{msg.suggestedAction.label}</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                      {msg.engine && (
                        <span className="text-[9px] text-slate-500 font-medium">
                          {msg.engine}
                        </span>
                      )}
                      <span className={msg.sender === 'user' ? 'text-blue-100 ml-auto' : 'ml-auto'}>
                        {msg.timestamp}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {isChatLoading && (
                <div className="flex items-center gap-2 text-xs text-slate-400 pl-11">
                  <span className="w-2 h-2 rounded-full bg-blue-600 animate-ping" />
                  <span>CareerNexus AI is evaluating data models and synthesizing guidance...</span>
                </div>
              )}

              {chatError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center justify-between">
                  <span>{chatError}</span>
                  <button
                    onClick={() => handleSendMessage(inputText || 'How can I improve my software engineering profile?')}
                    className="font-bold underline cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              )}
            </div>

            {/* Input Form */}
            <div className="p-3 border-t border-slate-200 bg-slate-50 rounded-b-xl">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage(inputText);
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Ask for resume feedback, interview advice, or skill-gap analysis..."
                  disabled={isChatLoading}
                  className="flex-1 px-4 py-2.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-600 focus:border-transparent text-slate-900 placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim() || isChatLoading}
                  className="px-4 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-semibold text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Send</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: CV & RESUME ANALYSIS (FR-14)                                       */}
      {/* ========================================================================= */}
      {activeTab === 'cv-analysis' && (
        <div className="space-y-6">
          {/* Action bar */}
          <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Comprehensive CV Technical Audit</h2>
              <p className="text-xs text-slate-500">
                Audits profile completeness, action verb clarity, ATS keyword density, and project outcomes.
              </p>
            </div>
            <button
              onClick={loadCvAnalysis}
              disabled={isCvLoading}
              className="px-3.5 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors shadow-2xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isCvLoading ? 'animate-spin' : ''}`} />
              <span>{isCvLoading ? 'Auditing...' : 'Re-Run Audit'}</span>
            </button>
          </div>

          {cvError && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center justify-between">
              <span>{cvError}</span>
              <button onClick={loadCvAnalysis} className="font-bold underline cursor-pointer">
                Retry Audit
              </button>
            </div>
          )}

          {isCvLoading && (
            <div className="p-12 text-center bg-white rounded-xl border border-slate-200 space-y-3">
              <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
              <p className="text-xs text-slate-600 font-medium">
                Evaluating candidate profile, education history, portfolio repositories, and ATS keyword relevance...
              </p>
            </div>
          )}

          {!isCvLoading && cvAnalysis && (
            <div className="space-y-6">
              {/* Score & Engine Info Card */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Score Card */}
                <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-2xs flex items-center gap-4">
                  <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                    <svg className="w-16 h-16 transform -rotate-90">
                      <circle cx="32" cy="32" r="26" stroke="#e2e8f0" strokeWidth="6" fill="transparent" />
                      <circle
                        cx="32"
                        cy="32"
                        r="26"
                        stroke="#2563eb"
                        strokeWidth="6"
                        fill="transparent"
                        strokeDasharray={163.36}
                        strokeDashoffset={163.36 - (163.36 * cvAnalysis.overallScore) / 100}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute text-base font-black text-slate-900">
                      {cvAnalysis.overallScore}%
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      ATS Readiness Score
                    </span>
                    <span className="text-sm font-bold text-slate-900 block mt-0.5">
                      {cvAnalysis.overallScore >= 85 ? 'Strong Interview Readiness' : 'Moderate Alignment'}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Evaluated across 6 core university criteria
                    </span>
                  </div>
                </div>

                {/* Engine Source */}
                <div className="md:col-span-2 p-5 rounded-xl bg-slate-50 border border-slate-200 shadow-2xs flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <Zap className="w-4 h-4 text-amber-500" />
                      <span>{cvAnalysis.engine}</span>
                    </span>
                    {cvAnalysis.isDemo && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                        Sandbox Demo Fallback
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    {cvAnalysis.summaryCritique}
                  </p>
                  <div className="pt-2 text-[10px] text-slate-400 border-t border-slate-200/80 mt-2">
                    {cvAnalysis.advisoryNotice}
                  </div>
                </div>
              </div>

              {/* Strengths & Weaknesses */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Strengths */}
                <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-3">
                  <h3 className="text-xs font-bold text-emerald-800 uppercase tracking-wide flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Identified Profile Strengths</span>
                  </h3>
                  <ul className="space-y-2">
                    {cvAnalysis.strengths.map((str, idx) => (
                      <li key={idx} className="text-xs text-slate-700 flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Weaknesses / Growth Areas */}
                <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-3">
                  <h3 className="text-xs font-bold text-amber-800 uppercase tracking-wide flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span>High-Impact Growth Opportunities</span>
                  </h3>
                  <ul className="space-y-2">
                    {cvAnalysis.weaknesses.map((weak, idx) => (
                      <li key={idx} className="text-xs text-slate-700 flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                        <span>{weak}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Recommended ATS Keywords */}
              <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                    Recommended ATS Keywords for Software Engineering
                  </h3>
                  <span className="text-[11px] text-slate-400">Add relevant competencies to your CV text</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {cvAnalysis.keywordSuggestions.map((kw, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold"
                    >
                      + {kw}
                    </span>
                  ))}
                </div>
              </div>

              {/* Section-by-Section Improvements */}
              <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                    Section-by-Section CV Action Items
                  </h3>
                  <button
                    onClick={() => onNavigate('ui03')}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:text-blue-800 cursor-pointer"
                  >
                    <span>Open in CV Builder</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="divide-y divide-slate-100">
                  {cvAnalysis.sectionImprovements.map((sec, idx) => (
                    <div key={idx} className="py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-2 text-xs">
                      <div className="w-40 font-bold text-slate-900 shrink-0">
                        {sec.section}
                      </div>
                      <div className="flex-1 space-y-1">
                        <p className="text-slate-500 text-[11px]">{sec.currentObservation}</p>
                        <p className="text-slate-800 font-medium">{sec.recommendedAction}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: SKILL-GAP REPORT (FR-15)                                           */}
      {/* ========================================================================= */}
      {activeTab === 'skill-gap' && (
        <div className="space-y-6">
          {/* Target Role Selector Bar */}
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-900 block">
                Benchmark Role Alignment:
              </label>
              <div className="flex items-center gap-2">
                <select
                  value={selectedRole}
                  onChange={(e) => {
                    setSelectedRole(e.target.value);
                    loadSkillGap(e.target.value);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 bg-white focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
                >
                  {TARGET_ROLE_OPTIONS.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => loadSkillGap(selectedRole)}
                  disabled={isGapLoading}
                  className="p-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-600 cursor-pointer disabled:opacity-50"
                  title="Refresh benchmark"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isGapLoading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Targeted Position
              </span>
              <span className="text-xs font-bold text-blue-700">{selectedRole}</span>
            </div>
          </div>

          {gapError && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center justify-between">
              <span>{gapError}</span>
              <button onClick={() => loadSkillGap(selectedRole)} className="font-bold underline cursor-pointer">
                Retry Benchmark
              </button>
            </div>
          )}

          {isGapLoading && (
            <div className="p-12 text-center bg-white rounded-xl border border-slate-200 space-y-3">
              <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
              <p className="text-xs text-slate-600 font-medium">
                Comparing your skill inventory against verified industry job descriptions for {selectedRole}...
              </p>
            </div>
          )}

          {!isGapLoading && skillGap && (
            <div className="space-y-6">
              {/* Top Alignment Overview */}
              <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-2xs grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                <div className="text-center md:text-left">
                  <span className="text-3xl font-black text-blue-700">{skillGap.matchPercentage}%</span>
                  <span className="text-xs font-bold text-slate-900 block mt-1">Role Competency Match</span>
                  <span className="text-[11px] text-slate-500">
                    {skillGap.matchedSkills.length} matched · {skillGap.missingSkills.length} gap(s) identified
                  </span>
                </div>

                <div className="md:col-span-2 space-y-2">
                  <p className="text-xs text-slate-700 leading-relaxed font-medium">
                    {skillGap.summary}
                  </p>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400">
                    <span>Engine: {skillGap.engine}</span>
                    <span>·</span>
                    <span>{skillGap.advisoryNotice}</span>
                  </div>
                </div>
              </div>

              {/* Matched vs Missing Skills Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Matched Skills */}
                <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-emerald-800 uppercase tracking-wide flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Verified Matched Competencies</span>
                    </h3>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                      {skillGap.matchedSkills.length} Verified
                    </span>
                  </div>

                  <div className="space-y-2">
                    {skillGap.matchedSkills.map((m, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-bold text-slate-900 block">{m.skill}</span>
                          <span className="text-[10px] text-slate-500">
                            Candidate: {m.candidateProficiency} · Req: {m.requiredProficiency}
                          </span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            m.matchStatus === 'MATCHED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {m.matchStatus}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Missing Skills */}
                <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-amber-800 uppercase tracking-wide flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      <span>Missing Industry Skills</span>
                    </h3>
                    <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded">
                      {skillGap.missingSkills.length} High Impact Gaps
                    </span>
                  </div>

                  <div className="space-y-2">
                    {skillGap.missingSkills.map((ms, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1.5 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">{ms.skill}</span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              ms.importance === 'HIGH'
                                ? 'bg-red-100 text-red-800'
                                : ms.importance === 'MEDIUM'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {ms.importance} PRIORITY
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">{ms.reason}</p>
                        <div className="pt-1 flex items-center justify-between text-[11px]">
                          <span className="text-blue-700 font-medium flex items-center gap-1">
                            <BookOpen className="w-3 h-3" />
                            {ms.recommendedCourseTopic}
                          </span>
                          <button
                            onClick={() => onNavigate('courses')}
                            className="font-bold text-blue-700 hover:text-blue-800 underline cursor-pointer"
                          >
                            Enroll to Close Gap
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recommended Action Steps */}
              <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-3">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                  Strategic Action Steps to Bridge Missing Gaps
                </h3>
                <div className="space-y-2">
                  {skillGap.learningSteps.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-700">
                      <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-[10px] mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: CAREER PROGRESSION ROADMAP (FR-12 / FR-15)                        */}
      {/* ========================================================================= */}
      {activeTab === 'roadmap' && (
        <div className="space-y-6">
          {/* Controls Bar */}
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Target Role
                </label>
                <select
                  value={roadmapRole}
                  onChange={(e) => {
                    setRoadmapRole(e.target.value);
                    loadCareerRoadmap(e.target.value, roadmapMonths);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 bg-white focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
                >
                  {TARGET_ROLE_OPTIONS.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Target Horizon
                </label>
                <select
                  value={roadmapMonths}
                  onChange={(e) => {
                    const m = Number(e.target.value);
                    setRoadmapMonths(m);
                    loadCareerRoadmap(roadmapRole, m);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 bg-white focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
                >
                  <option value={3}>3 Months (Accelerated)</option>
                  <option value={6}>6 Months (Standard Semester)</option>
                  <option value={12}>12 Months (Comprehensive)</option>
                </select>
              </div>

              <button
                onClick={() => loadCareerRoadmap(roadmapRole, roadmapMonths)}
                disabled={isRoadmapLoading}
                className="mt-4 px-3.5 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors shadow-2xs"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRoadmapLoading ? 'animate-spin' : ''}`} />
                <span>{isRoadmapLoading ? 'Planning...' : 'Generate Plan'}</span>
              </button>
            </div>

            <div className="text-right">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Progression Horizon
              </span>
              <span className="text-xs font-bold text-blue-700">{roadmapMonths} Months Plan</span>
            </div>
          </div>

          {roadmapError && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center justify-between">
              <span>{roadmapError}</span>
              <button
                onClick={() => loadCareerRoadmap(roadmapRole, roadmapMonths)}
                className="font-bold underline cursor-pointer"
              >
                Retry Generation
              </button>
            </div>
          )}

          {isRoadmapLoading && (
            <div className="p-12 text-center bg-white rounded-xl border border-slate-200 space-y-3">
              <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
              <p className="text-xs text-slate-600 font-medium">
                Synthesizing ordered learning milestones, estimated hours, and curriculum resources for {roadmapRole}...
              </p>
            </div>
          )}

          {!isRoadmapLoading && roadmap && (
            <div className="space-y-6">
              {/* Strategic Advice Card */}
              <div className="p-5 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-blue-900 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-blue-950 flex items-center gap-1.5">
                    <Compass className="w-4 h-4 text-blue-700" />
                    <span>Advisor Strategic Plan: {roadmap.targetRole}</span>
                  </span>
                  <span className="text-[10px] font-semibold text-blue-700">
                    Engine: {roadmap.engine}
                  </span>
                </div>
                <p className="leading-relaxed text-blue-800">{roadmap.strategicAdvice}</p>
                <div className="text-[10px] text-blue-600/90 pt-1 border-t border-blue-200/60">
                  {roadmap.advisoryNotice}
                </div>
              </div>

              {/* Milestones Timeline */}
              <div className="space-y-4">
                {roadmap.milestones.map((m, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-xl bg-white border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-start justify-between gap-4"
                  >
                    {/* Left: Milestone Number & Title */}
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-700 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-2xs">
                        {m.milestoneNumber}
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-900">{m.skill}</h4>
                          <span
                            className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                              m.priority === 'HIGH'
                                ? 'bg-red-100 text-red-800'
                                : m.priority === 'MEDIUM'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {m.priority} PRIORITY
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{m.learningObjective}</p>
                        <div className="flex items-center gap-1.5 text-xs text-blue-700 font-medium pt-1">
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Curriculum: {m.suggestedResource}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Duration (Clearly Labeled AI Suggestion) & Action */}
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <div className="text-right">
                        <div className="flex items-center gap-1 text-xs font-bold text-slate-900">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{m.estimatedDuration}</span>
                        </div>
                        <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200/60 block mt-0.5">
                          {m.estimatedDurationLabel}
                        </span>
                      </div>

                      <button
                        onClick={() => onNavigate('courses')}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                      >
                        <span>Start Learning</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
