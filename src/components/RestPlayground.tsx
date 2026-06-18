/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { MockDatabase } from '../types';
import { handleSimulatedRequest, parseMockToken } from '../simulator';
import { Send, Terminal, Key, ShieldCheck, HelpCircle, Code, ChevronRight } from 'lucide-react';

interface RestPlaygroundProps {
  db: MockDatabase;
  onUpdateDb: (newDb: MockDatabase) => void;
}

interface RequestPreset {
  name: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  url: string;
  headers: Record<string, string>;
  body: string;
  description: string;
}

export const RestPlayground: React.FC<RestPlaygroundProps> = ({ db, onUpdateDb }) => {
  const [method, setMethod] = useState<'GET' | 'POST' | 'PUT' | 'DELETE'>('GET');
  const [url, setUrl] = useState('/api/transactions');
  const [requestBody, setRequestBody] = useState('');
  const [headers, setHeaders] = useState<Record<string, string>>({
    'Content-Type': 'application/json',
  });
  const [includeJwt, setIncludeJwt] = useState<boolean>(true);
  
  // Response states
  const [responseStatus, setResponseStatus] = useState<number | null>(null);
  const [responseStatusText, setResponseStatusText] = useState<string>('');
  const [responseBody, setResponseBody] = useState<string>('');
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const [requestProgress, setRequestProgress] = useState<boolean>(false);

  // Load presets
  const PRESETS: RequestPreset[] = [
    {
      name: 'Auth: Register User',
      method: 'POST',
      url: '/api/auth/register',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'alice_springs',
        email: 'alice@spring.org',
        password: 'securePassword55'
      }, null, 2),
      description: 'Step 8: Registers a new student or developer user inside the system.'
    },
    {
      name: 'Auth: Login (Receive JWT)',
      method: 'POST',
      url: '/api/auth/login',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'student_coder',
        password: 'any_mock_password'
      }, null, 2),
      description: 'Step 8: Authenticates username credentials. Returns a temporary authorized JSON Web Token (JWT).'
    },
    {
      name: 'Get: Fetch User Transactions',
      method: 'GET',
      url: '/api/transactions',
      headers: { 'Content-Type': 'application/json' },
      body: '',
      description: 'Step 7: Fetches the list of income and expense items matching the logged-in user profile.'
    },
    {
      name: 'Get: Filter Transactions (Food Only)',
      method: 'GET',
      url: '/api/transactions?categoryId=3',
      headers: { 'Content-Type': 'application/json' },
      body: '',
      description: 'Step 9: Fetches transactions filtered by Category selection index matching "Food & Dining".'
    },
    {
      name: 'Post: Add New Expense (Groceries)',
      method: 'POST',
      url: '/api/transactions',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: 84.50,
        description: 'Weekly Trader Joes organic food run',
        categoryId: 3
      }, null, 2),
      description: 'Step 7: Creates a new user transaction record. Deducts balance from income pool.'
    },
    {
      name: 'Post: Add New Income (Freelance Pay)',
      method: 'POST',
      url: '/api/transactions',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: 1550.00,
        description: 'React dashboard project payment',
        categoryId: 2
      }, null, 2),
      description: 'Step 7: Appends a positive income to the users account pool.'
    },
    {
      name: 'Get: Fetch Monthly Summary Report',
      method: 'GET',
      url: '/api/summary/monthly?year=2026&month=6',
      headers: { 'Content-Type': 'application/json' },
      body: '',
      description: 'Step 9: Dynamically reads, sums, and compiles income vs expense balances for June 2026.'
    },
    {
      name: 'Delete: Remove Transaction (ID: 3)',
      method: 'DELETE',
      url: '/api/transactions/3',
      headers: { 'Content-Type': 'application/json' },
      body: '',
      description: 'Step 7: Removes a selected financial record from SQLite/PostgreSQL.'
    }
  ];

  // Pick Preset
  const handleApplyPreset = (preset: RequestPreset) => {
    setMethod(preset.method);
    setUrl(preset.url);
    setRequestBody(preset.body);
  };

  const handleExecuteRequest = () => {
    setRequestProgress(true);
    
    // Simulate slight network delay
    setTimeout(() => {
      // Assemble final headers
      const finalHeaders: Record<string, string> = { ...headers };
      if (includeJwt && db.jwtToken) {
        finalHeaders['Authorization'] = `Bearer ${db.jwtToken}`;
      } else {
        delete finalHeaders['Authorization'];
      }

      const response = handleSimulatedRequest(method, url, finalHeaders, requestBody, db, (newDb) => {
        // If login successful, register token inside global db mock context
        if (url === '/api/auth/login' && response.status === 200) {
          try {
            const parsed = JSON.parse(response.body);
            newDb.jwtToken = parsed.token;
            newDb.currentUserId = parsed.user.id;
          } catch (err) {}
        }
        onUpdateDb(newDb);
      });

      // Format custom Java Spring Boot spring startup logs styling
      const now = new Date();
      const timestamp = now.toISOString().replace('T', ' ').substring(0, 19);
      const formattedLogs = response.logs.map(logLine => {
        return `${timestamp}  INFO 14002 --- [nio-8080-exec-1] c.s.e.SpringRESTApplication : ${logLine}`;
      });

      setResponseStatus(response.status);
      setResponseStatusText(response.statusText);
      setResponseBody(response.body);
      setConsoleLogs(prev => [...prev, ...formattedLogs]);
      setRequestProgress(false);
    }, 450);
  };

  useEffect(() => {
    // Populate terminal console log on initial load
    const now = new Date();
    const timestamp = now.toISOString().replace('T', ' ').substring(0, 19);
    setConsoleLogs([
      `${timestamp}  INFO 14002 --- [           main] c.s.e.SpringRESTApplication : Starting SpringRESTApplication v0.0.1 on localhost`,
      `${timestamp}  INFO 14002 --- [           main] c.s.e.SpringRESTApplication : No active profile set, falling back to default profiles: default`,
      `${timestamp}  INFO 14002 --- [           main] .s.d.r.c.RepositoryConfigurationDelegate : Bootstrapping Spring Data JPA repositories in DEFAULT mode.`,
      `${timestamp}  INFO 14002 --- [           main] .s.d.r.c.RepositoryConfigurationDelegate : Finished Spring Data repository scanning in 42ms.`,
      `${timestamp}  INFO 14002 --- [           main] o.s.b.w.embedded.tomcat.TomcatWebServer  : Tomcat initialized with port(s): 8080 (http)`,
      `${timestamp}  INFO 14002 --- [           main] o.h.e.t.s.w.WebappResourceDialectMapping : PostgreSQL database connection initialized.`,
      `${timestamp}  INFO 14002 --- [           main] o.s.b.w.embedded.tomcat.TomcatWebServer  : Tomcat started on port(s): 8080 (http) with context path ''`,
      `${timestamp}  INFO 14002 --- [           main] c.s.e.SpringRESTApplication : Started SpringRESTApplication in 1.43 seconds (JVM running for 2.1)`
    ]);
  }, []);

  const clearTerminal = () => {
    setConsoleLogs([`-- Console logs cleared --`]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
      {/* REST Control Form */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-sans font-bold text-slate-800 text-sm">Postman-Style REST Executor</h3>
              <p className="text-xs text-slate-500 mt-0.5">Test individual controllers, summaries, and authentication endpoints.</p>
            </div>
            <div className="flex items-center gap-2">
              {db.jwtToken ? (
                <span className="flex items-center gap-1 text-[11px] bg-green-50 text-green-700 px-2 py-1 rounded border border-green-100">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  JWT Active
                </span>
              ) : (
                <span className="flex items-center gap-1 text-[11px] bg-amber-50 text-amber-700 px-2 py-1 rounded border border-amber-100">
                  <Key className="w-3.5 h-3.5" />
                  Unauthenticated
                </span>
              )}
            </div>
          </div>

          {/* Quick Preset Selectors */}
          <div className="mt-4">
            <span className="text-[11px] font-sans font-bold text-slate-400 uppercase tracking-wide">Quick Endpoint Presets:</span>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {PRESETS.map((preset, index) => (
                <button
                  key={index}
                  onClick={() => handleApplyPreset(preset)}
                  className={`text-left p-2.5 rounded-xl border text-xs transition-all flex flex-col justify-between min-h-[62px] ${
                    url === preset.url && method === preset.method
                      ? 'border-green-600 bg-green-50/20 shadow-sm'
                      : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-bold text-slate-800 text-[11px] truncate pr-1">{preset.name}</span>
                    <span className={`text-[9px] font-extrabold px-1 py-0.5 rounded ${
                      preset.method === 'GET' ? 'bg-blue-100 text-blue-700' :
                      preset.method === 'POST' ? 'bg-green-100 text-green-700' :
                      preset.method === 'PUT' ? 'bg-amber-100 text-amber-700' :
                      'bg-rose-100 text-rose-700'
                    }`}>
                      {preset.method}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-slate-500 mt-1 truncate w-full">{preset.url}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Active Endpoint Builder */}
          <div className="mt-4 space-y-3 bg-slate-50/50 border border-slate-200/60 p-4 rounded-xl">
            <div className="flex items-center gap-2">
              {/* Method Selector */}
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as any)}
                className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-700 outline-none shadow-sm focus:border-green-500"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
              </select>

              {/* Endpoint Address */}
              <div className="flex-1 flex bg-white border border-slate-200 rounded-lg shadow-sm">
                <span className="px-2.5 py-1.5 text-xs font-mono text-slate-400 bg-slate-50 border-r border-slate-100 rounded-l-lg select-none">
                  http://localhost:8080
                </span>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs font-mono text-slate-800 bg-white border-0 focus:ring-0 outline-none rounded-r-lg"
                  placeholder="/api/transactions"
                />
              </div>
            </div>

            {/* JWT Headers Authorization Middleware Selector */}
            <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-xs text-slate-600">
              <span className="flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                <span>Inject current JWT into Headers?</span>
              </span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeJwt}
                  onChange={(e) => setIncludeJwt(e.target.checked)}
                  className="sr-only peer"
                  disabled={!db.jwtToken}
                />
                <div className={`w-8 h-4 rounded-full transition-colors relative ${
                  includeJwt && db.jwtToken ? 'bg-green-600' : 'bg-slate-300'
                }`}>
                  <div className={`w-3.5 h-3.5 bg-white rounded-full absolute top-[1px] transition-transform ${
                    includeJwt && db.jwtToken ? 'translate-x-[15px]' : 'translate-x-[1px]'
                  }`} />
                </div>
              </label>
            </div>

            {/* Display token helper details */}
            {db.jwtToken && (
              <div className="bg-slate-900 text-slate-300 rounded-lg p-2 text-[10px] font-mono flex items-center gap-2 overflow-hidden border border-slate-800">
                <span className="text-amber-400 uppercase font-bold shrink-0">Header:</span>
                <span className="truncate flex-1 text-slate-400">
                  Authorization: Bearer {db.jwtToken}
                </span>
              </div>
            )}
          </div>

          {/* JSON Body config */}
          {(method === 'POST' || method === 'PUT') && (
            <div className="mt-4">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-sans font-bold text-slate-400 uppercase tracking-wide">
                  HTTP Request Body (JSON)
                </label>
                <span className="text-[10px] text-green-700 font-mono">application/json</span>
              </div>
              <textarea
                value={requestBody}
                onChange={(e) => setRequestBody(e.target.value)}
                rows={5}
                className="w-full mt-2 font-mono text-xs bg-slate-950 text-emerald-400 p-3 rounded-lg border border-slate-300 focus:outline-none focus:border-green-600 shadow-inner"
                placeholder='{
  "amount": 500
}'
              />
            </div>
          )}
        </div>

        {/* Action button */}
        <button
          onClick={handleExecuteRequest}
          disabled={requestProgress}
          className="w-full py-2.5 bg-green-600 hover:bg-green-700 disabled:bg-slate-300 text-white rounded-lg font-sans font-medium text-xs shadow transition-all flex items-center justify-center gap-2 hover:scale-[1.01]"
        >
          {requestProgress ? (
            <>
              <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span>Processing Request...</span>
            </>
          ) : (
            <>
              <Send className="w-3.5 h-3.5" />
              <span>Send API Request</span>
            </>
          )}
        </button>
      </div>

      {/* REST API Output Panel */}
      <div className="flex flex-col gap-4">
        {/* Response JSON Monitor */}
        <div className="bg-slate-950 rounded-xl p-4 border border-slate-900 shadow-lg flex-1 flex flex-col justify-between min-h-[300px]">
          <div>
            <div className="flex items-center justify-between border-b border-slate-900 pb-3">
              <div className="flex items-center gap-1.5">
                <Code className="w-4 h-4 text-slate-400" />
                <span className="font-sans font-bold text-xs text-slate-200">REST API HTTP Response</span>
              </div>
              {responseStatus !== null && (
                <div className="flex items-center gap-2 font-mono text-[11px]">
                  <span className="text-slate-500">Status:</span>
                  <span className={`font-extrabold px-2 py-0.5 rounded ${
                    responseStatus >= 200 && responseStatus < 300 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                    responseStatus >= 400 ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-slate-800 text-slate-300'
                  }`}>
                    {responseStatus} {responseStatusText}
                  </span>
                </div>
              )}
            </div>

            {/* Display JSON Output */}
            <div className="mt-3 flex-1 overflow-auto max-h-[220px]">
              {responseBody ? (
                <pre className="font-mono text-xs text-slate-200 p-2 overflow-x-auto rounded-lg bg-black/30 select-text">
                  {responseBody}
                </pre>
              ) : (
                <div className="h-[200px] flex flex-col items-center justify-center text-slate-600 text-xs italic">
                  <span>No response payload active.</span>
                  <span className="mt-1 text-[11px] text-slate-700">Click "Send API Request" above to simulate endpoints.</span>
                </div>
              )}
            </div>
          </div>
          <div className="text-[9px] font-mono text-slate-600 border-t border-slate-900/60 pt-2 text-right">
            Content-Type: application/json; charset=UTF-8
          </div>
        </div>

        {/* Live Spring Boot Filter Log Terminal */}
        <div className="bg-slate-950 border border-slate-900 rounded-xl p-4 flex flex-col h-[230px] shadow-lg">
          <div className="flex items-center justify-between border-b border-slate-900 pb-2 mb-2">
            <div className="flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-mono text-xs text-slate-200 uppercase tracking-wider font-extrabold">Spring Boot Server Terminal Output</span>
            </div>
            <button
              onClick={clearTerminal}
              className="font-mono text-[10px] text-slate-500 hover:text-slate-300 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded transition"
            >
              Clear Log
            </button>
          </div>
          <div className="flex-1 overflow-y-auto font-mono text-[10px] text-emerald-500/90 space-y-1 select-text custom-scrollbar">
            {consoleLogs.map((log, index) => (
              <div key={index} className="leading-relaxed hover:bg-slate-900/40 p-0.5 rounded">
                {log}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
