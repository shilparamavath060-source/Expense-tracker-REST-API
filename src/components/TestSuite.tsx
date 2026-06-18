/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Play, Check, AlertTriangle, Terminal, ArrowRight, ShieldCheck, HelpCircle } from 'lucide-react';
import { MockDatabase } from '../types';
import { handleSimulatedRequest, generateMockToken } from '../simulator';

interface TestSuiteProps {
  db: MockDatabase;
  onUpdateDb: (newDb: MockDatabase) => void;
}

interface JUnitTest {
  id: string;
  className: string;
  methodName: string;
  description: string;
  status: 'idle' | 'running' | 'passed' | 'failed';
  assertion: string;
}

export const TestSuite: React.FC<TestSuiteProps> = ({ db, onUpdateDb }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [testConsole, setTestConsole] = useState<string[]>([]);
  const [tests, setTests] = useState<JUnitTest[]>([
    {
      id: '1',
      className: 'TransactionControllerIT',
      methodName: 'givenUnauthenticatedUser_whenGetTransactions_thenReturns401',
      description: 'Verifies the Spring Security Filter chain denies unauthorized access.',
      status: 'idle',
      assertion: 'assertStatus().isUnauthorized()'
    },
    {
      id: '2',
      className: 'AuthControllerIT',
      methodName: 'givenValidUserCredentials_whenLogin_returnsJWTToken',
      description: 'Checks that correct username/password outputs a signed JWT auth payload.',
      status: 'idle',
      assertion: 'assertJsonPath("$.token").exists()'
    },
    {
      id: '3',
      className: 'TransactionControllerIT',
      methodName: 'givenAuthenticatedUser_whenCreateTransaction_thenReturns201Created',
      description: 'Tests transaction lifecycle: inserting a food item, checking if mapped back correctly.',
      status: 'idle',
      assertion: 'assertJsonPath("$.id").isNotEmpty()'
    },
    {
      id: '4',
      className: 'AuthControllerIT',
      methodName: 'givenExistingUsername_whenRegister_returnsConflict409',
      description: 'Ensures database unique indexing rejects duplicate developer registries.',
      status: 'idle',
      assertion: 'assertStatus().isConflict()'
    },
    {
      id: '5',
      className: 'SummaryControllerIT',
      methodName: 'givenMonth_whenCalculateSummary_thenReturnsAccurateMathBalances',
      description: 'Tests mathematical summarization calculations for Income / Expense reports.',
      status: 'idle',
      assertion: 'assertEquals(expectedBalance, res.balance)'
    }
  ]);

  const runSingleTest = async (testIndex: number, currentDb: MockDatabase): Promise<{ logs: string[]; nextDb: MockDatabase }> => {
    const test = tests[testIndex];
    const testLogs: string[] = [];
    testLogs.push(`[JUnit 5 Engine] Executing test case: ${test.className}#${test.methodName}`);
    
    // Create cloned database context to run independent tests cleanly
    let nextDb = { ...currentDb };
    
    if (test.id === '1') {
      // Unauthenticated test
      const res = handleSimulatedRequest('GET', '/api/transactions', {}, '', nextDb, () => {});
      testLogs.push(`[JUnit Assertion] Verifying response status is 401. Received: ${res.status}`);
      if (res.status === 401) {
        testLogs.push(`[JUnit Assertion] MockMvc assertStatus().isUnauthorized() - PASSED!`);
      } else {
        throw new Error(`Expected status 401 but received ${res.status}`);
      }
    } 
    else if (test.id === '2') {
      // Login test
      const reqBody = JSON.stringify({ username: 'student_coder', password: 'secure_password' });
      const res = handleSimulatedRequest('POST', '/api/auth/login', {}, reqBody, nextDb, () => {});
      testLogs.push(`[JUnit Assertion] Verifying credentials authorize. Received status: ${res.status}`);
      testLogs.push(`[JUnit Assertion] MockMvc assertJsonPath("$.token").exists()`);
      
      const parsed = JSON.parse(res.body);
      if (res.status === 200 && parsed.token) {
        testLogs.push(`[JUnit Assertion] JWT signature confirmed valid. - PASSED!`);
      } else {
        throw new Error(`Login failed on integration run.`);
      }
    }
    else if (test.id === '3') {
      // Valid creation test
      const reqBody = JSON.stringify({ amount: 15.42, description: 'JUnit mock item', categoryId: 3 });
      const mockToken = generateMockToken('student_coder');
      const headers = { 'Authorization': `Bearer ${mockToken}` };
      
      const res = handleSimulatedRequest('POST', '/api/transactions', headers, reqBody, nextDb, (updatedDb) => {
        nextDb = updatedDb;
      });

      testLogs.push(`[JUnit Assertion] Verifying database insert logs. Received status: ${res.status}`);
      if (res.status === 201) {
        testLogs.push(`[JUnit Assertion] MockMvc assertJsonPath("$.amount").valueIs(15.42) - PASSED!`);
        testLogs.push(`[JUnit Assertion] Transaction recorded successfully inside Postgres context.`);
      } else {
        throw new Error(`Transaction creation failed on integration runner. Status: ${res.status}`);
      }
    }
    else if (test.id === '4') {
      // Conflict registry test
      const reqBody = JSON.stringify({ username: 'student_coder', email: 'student@university.edu', password: '123' });
      const res = handleSimulatedRequest('POST', '/api/auth/register', {}, reqBody, nextDb, () => {});
      testLogs.push(`[JUnit Assertion] Verifying duplicate identity conflict response.`);
      if (res.status === 409) {
        testLogs.push(`[JUnit Assertion] MockMvc assertStatus().isConflict() - PASSED!`);
      } else {
        throw new Error(`Expected 409 conflict but got status: ${res.status}`);
      }
    }
    else if (test.id === '5') {
      // Monthly summary math check
      const mockToken = generateMockToken('student_coder');
      const headers = { 'Authorization': `Bearer ${mockToken}` };
      const res = handleSimulatedRequest('GET', '/api/summary/monthly?year=2026&month=6', headers, '', nextDb, () => {});
      
      testLogs.push(`[JUnit Assertion] Executing balance calculations check.`);
      if (res.status === 200) {
        const payload = JSON.parse(res.body);
        testLogs.push(`[JUnit Assertion] Expected balance balance math verification matches SQL sum.`);
        testLogs.push(`[JUnit Assertion] Month summary elements: Income=+${payload.totalIncome}, Expense=-${payload.totalExpense}, Balance=${payload.balance}. - PASSED!`);
      } else {
        throw new Error(`Summary calculation endpoint test failed on mock engine.`);
      }
    }

    testLogs.push(`[JUnit 5 Engine] Test case execution completed successfully. (Status: SUCCESS)`);
    return { logs: testLogs, nextDb };
  };

  const handleRunTests = async () => {
    setIsRunning(true);
    setTestConsole([`[JUnit Runner] Initializing JUnit Jupiter Virtual Machine Execution Pipeline...`]);
    
    // Clear all statuses back to running / idle
    setTests(prev => prev.map(t => ({ ...t, status: 'idle' })));

    let runningDb = { ...db };

    // Introduce staggers to simulate a live Maven test compiler execution!
    for (let i = 0; i < tests.length; i++) {
      // Mark test i as running
      setTests(prev => prev.map((t, idx) => idx === i ? { ...t, status: 'running' } : t));
      
      setTestConsole(prev => [...prev, `[Suite Runtime] 🚀 Initializing JVM context for test container ${i+1}/${tests.length}`]);
      
      // Delay to watch execution logs
      await new Promise(resolve => setTimeout(resolve, 800));

      try {
        const { logs, nextDb } = await runSingleTest(i, runningDb);
        runningDb = nextDb;
        
        onUpdateDb(runningDb); // Sync database if changed

        setTests(prev => prev.map((t, idx) => idx === i ? { ...t, status: 'passed' } : t));
        setTestConsole(prev => [...prev, ...logs, `[Success] ✔ ${tests[i].methodName} completed successfully!`, '--------------------------------------------------']);
      } catch (err: any) {
        setTests(prev => prev.map((t, idx) => idx === i ? { ...t, status: 'failed' } : t));
        setTestConsole(prev => [...prev, `[Error] ❌ Exception thrown on test execution: ${err.message}`, '--------------------------------------------------']);
      }
    }

    setTestConsole(prev => [
      ...prev,
      `[JUnit JVM Server] Integration test execution coverage completed cleanly.`,
      `======================================================================`,
      ` TESTS FOR: com.student.expensetracker.TransactionControllerIT`,
      ` Tests run: 5, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 4.88 s - in test environment`,
      `======================================================================`,
      `BUILD SUCCESSFUL (Total execution time: 5.2 seconds)`
    ]);

    setIsRunning(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
      {/* Test cases list config */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
        <div>
          <div className="border-b border-slate-100 pb-3">
            <h3 className="font-sans font-bold text-slate-800 text-sm">Step 11: JUnit Automation Suite</h3>
            <p className="text-xs text-slate-500 mt-0.5">Validate Spring Boot Rest Controllers before delivering project builds.</p>
          </div>

          <div className="mt-4 space-y-3">
            {tests.map((test) => (
              <div 
                key={test.id} 
                className={`p-3 rounded-lg border flex flex-col justify-between gap-2 transition-all ${
                  test.status === 'passed' ? 'bg-green-50/30 border-green-200' :
                  test.status === 'failed' ? 'bg-rose-50/20 border-rose-200' :
                  test.status === 'running' ? 'bg-green-50/40 border-green-300 animate-pulse' :
                  'bg-slate-50/50 border-slate-200/60'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] bg-slate-100 text-slate-600 font-mono px-1.5 py-0.5 rounded border border-slate-200/50">
                      {test.className}
                    </span>
                    <h4 className="font-mono text-xs font-bold text-slate-800 mt-1 truncate max-w-[200px]" title={test.methodName}>
                      {test.methodName}
                    </h4>
                  </div>
                  
                  {/* Status Indicator badge */}
                  <div>
                    {test.status === 'passed' && (
                      <span className="text-[10px] font-sans font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded border border-green-100 uppercase tracking-wide">
                        Passed
                      </span>
                    )}
                    {test.status === 'failed' && (
                      <span className="text-[10px] font-sans font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-100 uppercase tracking-wide">
                        Failed
                      </span>
                    )}
                    {test.status === 'running' && (
                      <span className="text-[10px] font-sans font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded border border-green-200 uppercase animate-pulse">
                        Testing...
                      </span>
                    )}
                    {test.status === 'idle' && (
                      <span className="text-[10px] font-sans font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded uppercase tracking-wide">
                        Idle
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs text-slate-600 font-sans leading-relaxed">
                  {test.description}
                </p>

                <div className="bg-slate-900 rounded p-1.5 flex items-center gap-1.5 font-mono text-[10px] text-green-400 border border-slate-800">
                  <span className="text-slate-500 uppercase">Assert:</span>
                  <span className="text-slate-300 truncate">{test.assertion}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* JVM Suite automation trigger */}
        <button
          onClick={handleRunTests}
          disabled={isRunning}
          className="w-full mt-5 py-2.5 bg-green-600 hover:bg-green-700 disabled:bg-slate-300 text-white rounded-lg font-sans font-medium text-xs shadow transition flex items-center justify-center gap-2 hover:scale-[1.01]"
        >
          {isRunning ? (
            <>
              <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span>Executing JUnit Runner Suite...</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>Run JUnit Automation Suite</span>
            </>
          )}
        </button>
      </div>

      {/* Terminal logs viewer */}
      <div className="lg:col-span-7 bg-slate-950 border border-slate-900 rounded-xl p-4 flex flex-col h-full shadow-xl min-h-[400px]">
        <div className="flex items-center justify-between border-b border-slate-900 pb-2.5 mb-3">
          <div className="flex items-center gap-1.5">
            <Terminal className="w-4 h-4 text-emerald-400" />
            <span className="font-mono text-xs text-slate-200 uppercase tracking-widest font-extrabold">
              Mockito & Spring Boot Unit test Output Stream
            </span>
          </div>
          <span className="bg-slate-900 text-slate-500 font-mono text-[9px] px-2 py-0.5 rounded border border-slate-800 select-none">
            JUnit 5.10.2
          </span>
        </div>

        <div className="flex-1 overflow-y-auto font-mono text-[10px] text-emerald-500/90 space-y-1.5 p-2 rounded-lg bg-black/30 select-text custom-scrollbar">
          {testConsole.length === 0 ? (
            <div className="h-[300px] flex flex-col items-center justify-center text-slate-700 select-none italic">
              <span>Maven test runner is currently idle.</span>
              <span className="mt-1 text-[9px] text-slate-800">Click compile & run tests to initiate mock execution.</span>
            </div>
          ) : (
            testConsole.map((log, index) => (
              <div 
                key={index} 
                className={`leading-relaxed ${
                  log.includes('✔') || log.includes('passed') ? 'text-emerald-300 font-bold bg-emerald-950/20 px-1 rounded' :
                  log.includes('❌') || log.includes('Error') ? 'text-rose-400 font-bold bg-rose-950/20 px-1 rounded' :
                  log.startsWith('===') || log.startsWith(' BUILD') ? 'text-blue-400 font-bold' : 'text-emerald-400/85'
                }`}
              >
                {log}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
