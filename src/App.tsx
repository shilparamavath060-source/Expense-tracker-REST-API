/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  STEPS_DATA, 
  INITIAL_CATEGORIES, 
  INITIAL_USERS, 
  INITIAL_TRANSACTIONS 
} from './data';
import { MockDatabase, Step } from './types';
import { LiveDatabase } from './components/LiveDatabase';
import { RestPlayground } from './components/RestPlayground';
import { TestSuite } from './components/TestSuite';
import { CodeWorkspace } from './components/CodeWorkspace';
import { SwaggerUI } from './components/SwaggerUI';
import { CodeExporter } from './components/CodeExporter';
import { 
  BookOpen, 
  Terminal, 
  Database, 
  Play, 
  Lightbulb, 
  CheckSquare, 
  Clock, 
  GraduationCap, 
  FolderDown, 
  FileCheck, 
  BookmarkCheck, 
  HelpCircle,
  ExternalLink,
  ChevronRight,
  ClipboardCheck,
  ShieldCheck,
  Check
} from 'lucide-react';

export default function App() {
  // Database simulation state
  const [db, setDb] = useState<MockDatabase>({
    users: INITIAL_USERS,
    categories: INITIAL_CATEGORIES,
    transactions: INITIAL_TRANSACTIONS,
    currentUserId: 1, // Default authed student_coder
    jwtToken: null,
  });

  // Steps Navigator States
  const [activeStepId, setActiveStepId] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  
  // Objectives Checklists
  const [objectiveChecks, setObjectiveChecks] = useState<Record<string, boolean>>({});

  // Tab state
  const [activeTab, setActiveTab] = useState<'guide' | 'postman' | 'swagger' | 'junit' | 'export' | 'verify'>('guide');

  // Time ticker state
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    // Standard UTC dynamic clock
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toISOString().replace('T', ' ').substring(0, 19) + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const activeStep = STEPS_DATA.find(s => s.id === activeStepId) || STEPS_DATA[0];

  // Objective checkbox toggle
  const handleToggleObjective = (stepId: number, objIdx: number) => {
    const key = `${stepId}-${objIdx}`;
    const nextChecks = { ...objectiveChecks, [key]: !objectiveChecks[key] };
    setObjectiveChecks(nextChecks);

    // Auto mark step completed if all objectives are ticked
    const stepObjectives = STEPS_DATA.find(s => s.id === stepId)?.objectives || [];
    const allChecked = stepObjectives.every((_, idx) => nextChecks[`${stepId}-${idx}`]);
    
    setCompletedSteps(prev => ({
      ...prev,
      [stepId]: allChecked
    }));
  };

  const handleResetDb = () => {
    setDb({
      users: INITIAL_USERS,
      categories: INITIAL_CATEGORIES,
      transactions: INITIAL_TRANSACTIONS,
      currentUserId: 1,
      jwtToken: null,
    });
  };

  const completedCount = Object.values(completedSteps).filter(Boolean).length;
  const totalCompletionPercent = Math.round((completedCount / STEPS_DATA.length) * 100);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans select-none antialiased text-slate-900">
      {/* Top Professional IDE Navigation Banner bar */}
      <header className="px-8 py-5 border-b border-slate-200 bg-white flex items-center justify-between flex-wrap gap-4 select-none shrink-0 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-mono font-bold tracking-widest uppercase rounded">
              Backend Workspace
            </span>
            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-mono font-bold tracking-widest uppercase rounded">
              Level: Beg–Int
            </span>
            <span className="group relative px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-mono font-bold tracking-widest uppercase rounded cursor-help">
              Status: Live Sandbox
              <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-64 p-3 bg-slate-900 border border-slate-800 text-slate-200 text-[11px] font-sans font-normal rounded-xl shadow-lg leading-relaxed normal-case tracking-normal z-50">
                <span className="block font-bold text-white mb-1">ℹ️ Live Sandbox Mode</span>
                An isolated client-side emulator processing SQL statements and Spring REST calls in real-time. Practice, test, and audit endpoints safely before moving to live production.
              </span>
            </span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 flex items-center gap-2">
            Expense Tracker REST API
          </h1>
        </div>

        {/* Dynamic developer metadata widgets */}
        <div className="flex items-center gap-6 text-right">
          <div className="hidden sm:block">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5 font-mono">Developer Server</p>
            <p className="text-xs font-bold text-slate-700 flex items-center gap-1 justify-end font-mono">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 inline-block animate-ping" />
              localhost:8080
            </p>
          </div>
          <div className="hidden lg:block">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5 font-mono">Dynamic JVM Time</p>
            <p className="text-xs font-bold text-slate-700 flex items-center gap-1 font-mono justify-end">
              <Clock className="w-3.5 h-3.5 text-slate-400 inline" />
              {currentTime || '2026-06-18 05:44:33 UTC'}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5 font-mono">Syllabus Progress</p>
            <p className="text-xs font-bold text-slate-800 font-mono">
              {completedCount}/12 Steps ({totalCompletionPercent}%)
            </p>
          </div>
        </div>
      </header>

      {/* Main app panel wrapper */}
      <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-6 p-6">
        
        {/* Left Column: Interactive Steps List (Scale 3 of 12) */}
        <div className="xl:col-span-3 flex flex-col gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col h-full justify-between">
            <div>
              <div className="border-b border-slate-100 pb-3 mb-3 flex items-center justify-between">
                <div>
                  <h2 className="font-sans font-bold text-slate-800 text-sm">Project Roadmap</h2>
                  <p className="text-[11px] text-slate-500 mt-0.5">12 Steps to completion of your REST API.</p>
                </div>
                <span className="text-[10px] font-mono font-bold text-green-700 bg-green-100 px-2.5 py-1 rounded-md">
                  {totalCompletionPercent}% Complete
                </span>
              </div>

              {/* Progress Bar indicator */}
              <div className="w-full bg-slate-100 rounded-full h-1.5 mb-4">
                <div 
                  className="bg-green-500 h-1.5 rounded-full transition-all duration-500" 
                  style={{ width: `${totalCompletionPercent}%` }}
                />
              </div>

              {/* Scrollable list of steps */}
              <div className="space-y-2 max-h-[50vh] xl:max-h-[64vh] overflow-y-auto pr-1 select-none custom-scrollbar">
                {STEPS_DATA.map((step) => {
                  const isActive = step.id === activeStepId;
                  const isCompleted = completedSteps[step.id];

                  return (
                    <button
                      key={step.id}
                      onClick={() => {
                        setActiveStepId(step.id);
                        setActiveTab('guide'); // Default load guide when shifting steps
                      }}
                      className={`w-full text-left p-3.5 rounded-xl border text-xs transition-all relative flex items-start gap-3 ${
                        isActive
                          ? 'border-l-4 border-l-green-500 bg-white border-slate-200 shadow-sm font-medium scale-[1.01]'
                          : 'bg-white border-slate-200/80 hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      {/* Checkboxes indicator */}
                      <div className="mt-0.5">
                        {isCompleted ? (
                          <div className="bg-green-500 text-white rounded-full p-0.5 flex items-center justify-center w-4 h-4 border border-green-600/20 shadow-sm animate-scaleUp">
                            <BookmarkCheck className="w-3 px-0.5" />
                          </div>
                        ) : (
                          <div className={`w-4 h-4 rounded-full border flex items-center justify-center font-sans font-bold text-[9px] ${
                            isActive ? 'border-green-400 text-green-600 bg-green-50' : 'border-slate-300 text-slate-500 bg-slate-50'
                          }`}>
                            {step.id}
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className={`font-bold text-[11px] truncate ${isActive ? 'text-slate-950' : 'text-slate-700'}`}>{step.title}</span>
                          <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded uppercase font-bold tracking-wide ${
                            isActive ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {step.badge}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 mt-1 line-clamp-1">{step.shortDesc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Demo Login Credentials notification */}
            <div className="mt-4 pt-4 border-t border-slate-100 bg-slate-50 p-3.5 rounded-xl space-y-1.5 border border-slate-200/50">
              <span className="text-[10px] font-sans font-black text-slate-600 uppercase tracking-widest block">Sandbox Credentials:</span>
              <div className="font-mono text-[10px] text-slate-500 space-y-1">
                <div className="flex justify-between">
                  <span>Username:</span>
                  <span className="font-bold text-slate-800 select-all">student_coder</span>
                </div>
                <div className="flex justify-between">
                  <span>Password:</span>
                  <span className="font-bold text-slate-800 select-all">any_mock_pass</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Central Workspace Pane: Code, Postman or JUnit Tabs (Scale 5 of 12) */}
        <div className="xl:col-span-5 flex flex-col gap-4">
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm flex-1 flex flex-col overflow-hidden">
            
            {/* Horizontal workspace Tab Buttons */}
            <div className="bg-slate-50 p-2.5 border-b border-slate-200 flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-1 spillover-ignore">
                <button
                  onClick={() => setActiveTab('guide')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-sans font-semibold transition flex items-center gap-1.5 ${
                    activeTab === 'guide'
                      ? 'bg-white shadow-xs text-slate-900 border border-slate-200 font-bold'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Guide + Code
                </button>
                
                <button
                  onClick={() => setActiveTab('postman')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-sans font-semibold transition flex items-center gap-1.5 ${
                    activeTab === 'postman'
                      ? 'bg-white shadow-xs text-slate-900 border border-slate-200 font-bold'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <Terminal className="w-3.5 h-3.5" />
                  REST Client
                </button>

                <button
                  onClick={() => setActiveTab('swagger')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-sans font-semibold transition flex items-center gap-1.5 ${
                    activeTab === 'swagger'
                      ? 'bg-white shadow-xs text-slate-900 border border-slate-200 font-bold'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <Database className="w-3.5 h-3.5" />
                  Swagger UI
                </button>

                <button
                  onClick={() => setActiveTab('junit')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-sans font-semibold transition flex items-center gap-1.5 ${
                    activeTab === 'junit'
                      ? 'bg-white shadow-xs text-slate-900 border border-slate-200 font-bold'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <Play className="w-3.5 h-3.5" />
                  JUnit Tests
                </button>

                <button
                  onClick={() => setActiveTab('verify')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-sans font-semibold transition flex items-center gap-1.5 ${
                    activeTab === 'verify'
                      ? 'bg-white shadow-xs text-slate-900 border border-slate-200 font-bold'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  How to Check
                </button>
              </div>

              {/* Bundle exporter */}
              <button
                onClick={() => setActiveTab('export')}
                className={`px-2.5 py-1 text-xs font-sans transition inline-flex items-center gap-1 rounded font-bold ${
                  activeTab === 'export' 
                    ? 'bg-green-600 text-white shadow-sm' 
                    : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                }`}
              >
                <FolderDown className="w-3 h-3" />
                Bundle
              </button>
            </div>

            {/* Sub-view Area depending on selected Tab */}
            <div className="flex-1 p-6 overflow-y-auto text-slate-800">
              {activeTab === 'guide' && (
                <div className="space-y-4">
                  {/* Step Description Card */}
                  <div className="space-y-2 border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] bg-green-50 text-green-700 font-bold font-sans px-2.5 py-1 rounded border border-green-100 uppercase tracking-widest">
                        Step {activeStep.id} • {activeStep.badge}
                      </span>
                    </div>
                    <h3 className="font-sans font-extrabold text-slate-900 text-lg leading-tight">
                      {activeStep.title}
                    </h3>
                    <p className="text-slate-600 text-xs leading-relaxed font-sans mt-2">
                      {activeStep.details}
                    </p>
                  </div>

                  {/* Objective Checkboxes */}
                  <div className="space-y-2.5 bg-slate-50 p-4 border border-slate-200/50 rounded-xl">
                    <span className="text-[11px] font-sans font-black text-slate-500 uppercase tracking-wider block">
                      Learning Objectives (Tick once learned or built):
                    </span>
                    <div className="space-y-1.5">
                      {activeStep.objectives.map((obj, index) => {
                        const isChecked = !!objectiveChecks[`${activeStep.id}-${index}`];
                        return (
                          <div 
                            key={index} 
                            onClick={() => handleToggleObjective(activeStep.id, index)}
                            className={`flex items-start gap-2.5 p-2 rounded-lg cursor-pointer transition select-none ${
                              isChecked ? 'bg-green-50 text-green-850 font-medium' : 'hover:bg-slate-100/50'
                            }`}
                          >
                            <span className="mt-0.5 shrink-0">
                              {isChecked ? (
                                <FileCheck className="w-4 h-4 text-green-600" />
                              ) : (
                                <CheckSquare className="w-4 h-4 text-slate-300" />
                              )}
                            </span>
                            <span className="text-xs text-slate-700 leading-relaxed font-sans">{obj}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Copyable code sections or extra Tips */}
                  {activeStep.codeFiles && activeStep.codeFiles.length > 0 ? (
                    <div className="space-y-3 pt-2">
                      <span className="text-[11px] font-sans font-black text-slate-400 uppercase tracking-wider block">
                        Java IDE Code Workspace templates:
                      </span>
                      <CodeWorkspace step={activeStep} />
                    </div>
                  ) : null}

                  {/* Tip container */}
                  {activeStep.tips && activeStep.tips.length > 0 && (
                    <div className="bg-amber-50/50 border border-amber-200/40 rounded-xl p-4 flex gap-3 text-xs leading-relaxed">
                      <Lightbulb className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-sans font-bold text-slate-800">Pro Developer Tips:</span>
                        <ul className="list-disc pl-4 mt-1.5 space-y-1 text-slate-600 font-sans">
                          {activeStep.tips.map((tip, idx) => (
                            <li key={idx}>{tip}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'postman' && (
                <RestPlayground db={db} onUpdateDb={setDb} />
              )}

              {activeTab === 'swagger' && (
                <SwaggerUI db={db} onUpdateDb={setDb} />
              )}

              {activeTab === 'junit' && (
                <TestSuite db={db} onUpdateDb={setDb} />
              )}

              {activeTab === 'export' && (
                <CodeExporter />
              )}

              {activeTab === 'verify' && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="border-b border-slate-100 pb-4">
                    <h3 className="font-sans font-black text-slate-900 text-lg flex items-center gap-2">
                      <ClipboardCheck className="w-5 h-5 text-green-600" />
                      Verification & Checking Manual
                    </h3>
                    <p className="text-slate-500 text-xs mt-1.5 leading-relaxed">
                      Follow this structured manual to check and verify that your Spring Boot REST API matches all requirements.
                    </p>
                  </div>

                  {/* Section 1: Database Connection */}
                  <div className="p-4 border border-slate-200 bg-slate-50/50 rounded-xl space-y-3">
                    <h4 className="font-sans font-bold text-slate-800 text-sm flex items-center gap-1.5">
                      <span className="bg-green-100 text-green-700 text-[10px] w-5 h-5 rounded-full inline-flex items-center justify-center font-bold">1</span>
                      PostgreSQL Connection Check
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Verify that your database service is running and tables auto-generate correctly:
                    </p>
                    <div className="bg-slate-950 p-3 rounded-lg font-mono text-[11px] text-slate-300 space-y-1 select-all">
                      <div className="text-emerald-400 font-bold mb-1"># Connection properties</div>
                      <div>URL: <span className="text-white">jdbc:postgresql://localhost:5432/expense_db</span></div>
                      <div>Username: <span className="text-white">postgres</span></div>
                      <div>Password: <span className="text-white">secure123</span></div>
                    </div>
                    <div className="bg-slate-900 p-2.5 rounded-lg font-mono text-[10px] text-slate-400 select-all leading-normal">
                      <span className="text-emerald-400">psql -U postgres -d expense_db</span> <br/>
                      <span className="text-slate-500">-- Verify tables auto-generated by Hibernate:</span> <br/>
                      <span className="text-white">\dt</span>
                    </div>
                  </div>

                  {/* Section 2: JWT Authentication */}
                  <div className="p-4 border border-slate-200 bg-slate-50/50 rounded-xl space-y-3">
                    <h4 className="font-sans font-bold text-slate-800 text-sm flex items-center gap-1.5">
                      <span className="bg-green-100 text-green-700 text-[10px] w-5 h-5 rounded-full inline-flex items-center justify-center font-bold">2</span>
                      JWT Security & Claims Check
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Test route constraints and credential validations systematically:
                    </p>
                    <div className="space-y-2">
                      <div className="border border-slate-100 rounded-lg p-2.5 bg-slate-50 space-y-1 text-xs">
                        <span className="font-bold text-rose-600 uppercase text-[9px] tracking-wide block">A. Guard Check (Unauthenticated)</span>
                        <div className="flex items-center justify-between font-mono text-[10.5px]">
                          <span>GET <span className="font-bold text-slate-800">/api/transactions</span></span>
                          <span className="text-rose-600 font-bold">401 Unauthorized</span>
                        </div>
                      </div>
                      <div className="border border-slate-100 rounded-lg p-2.5 bg-slate-50 space-y-1 text-xs">
                        <span className="font-bold text-green-700 uppercase text-[9px] tracking-wide block">B. Authentication Call</span>
                        <div className="flex items-center justify-between font-mono text-[10.5px]">
                          <span>POST <span className="font-bold text-slate-800">/api/auth/login</span></span>
                          <span className="text-green-600 font-bold">200 OK (With Bearer JWT)</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Section 3: Interactive Checklist */}
                  <div className="p-4 border border-green-200 bg-green-50/10 rounded-xl space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-sans font-bold text-slate-900 text-sm flex items-center gap-1.5">
                        <ClipboardCheck className="w-4 h-4 text-green-600" />
                        Verification Checkpoints Checklist
                      </h4>
                      <span className="text-[10px] font-mono text-green-700 font-bold bg-green-50 px-2 py-0.5 rounded">Interactive Checklist</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Mark each standard checker point once confirmed on your local development system:
                    </p>
                    
                    <div className="space-y-2 pt-1">
                      {[
                        "Relational schema has 'users', 'categories', and 'transactions' tables.",
                        "No credentials or sensitive data are written in logs or exposed in endpoints.",
                        "POST /api/auth/login credentials verify & generate standard JWT signature.",
                        "GET /api/transactions yields HTTP 401 for requests missing JWTs.",
                        "Passing Bearer JWT in the header returns transactions correctly.",
                        "Swagger UI endpoint listing shows complete API routing configurations.",
                        "All JUnit integration tests build, run, and terminate successfully."
                      ].map((item, idx) => {
                        const ckKey = `verify-ck-${idx}`;
                        const isChecked = !!objectiveChecks[ckKey];
                        return (
                          <div 
                            key={idx} 
                            onClick={() => {
                              setObjectiveChecks(prev => ({
                                ...prev,
                                [ckKey]: !prev[ckKey]
                              }));
                            }}
                            className={`flex items-start gap-2.5 p-2 rounded-lg cursor-pointer transition select-none ${
                              isChecked ? 'bg-green-50/70 text-green-900 font-medium' : 'hover:bg-slate-50 border border-slate-100'
                            }`}
                          >
                            <span className="mt-0.5 shrink-0">
                              {isChecked ? (
                                <FileCheck className="w-4 h-4 text-green-600" />
                              ) : (
                                <span className="w-4 h-4 rounded border border-slate-300 block bg-white" />
                              )}
                            </span>
                            <span className="text-xs text-slate-700 leading-relaxed font-sans">{item}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic PostgreSQL Active Terminal Monitor (Scale 4 of 12) */}
        <div className="xl:col-span-4 flex flex-col gap-4">
          <LiveDatabase db={db} onReset={handleResetDb} onUpdateDb={setDb} />
        </div>
        
      </div>

      {/* Bottom Footer bar */}
      <footer className="bg-white border-t border-slate-200 text-slate-500 py-4 px-8 flex items-center justify-between text-[11px] font-sans flex-wrap gap-2 select-none shadow-xs">
        <div className="flex items-center gap-6">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Timeline: ~2–3 Weeks</span>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Status: Sandbox Active</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
            <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest font-mono">Ready to Test</span>
          </div>
          <span className="text-slate-300">|</span>
          <a 
            href="https://start.spring.io/" 
            target="_blank" 
            referrerPolicy="no-referrer"
            className="hover:text-green-600 transition flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono"
          >
            Spring Initializr
            <ExternalLink className="w-3 h-3 text-slate-300" />
          </a>
          <a 
            href="https://spring.io/projects/spring-boot" 
            target="_blank" 
            referrerPolicy="no-referrer"
            className="hover:text-green-600 transition flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono"
          >
            Spring Docs
            <ExternalLink className="w-3 h-3 text-slate-300" />
          </a>
        </div>
      </footer>
    </div>
  );
}
