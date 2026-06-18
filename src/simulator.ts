/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MockDatabase, Transaction, Category, User } from './types';

// Simple tool to sign/decode mock JWTs for user simulations
export function generateMockToken(username: string): string {
  // Return base64 style token with user claims
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(JSON.stringify({ sub: username, exp: Date.now() + 86400000, roles: ['USER'] }));
  const signature = 'secured_spring_signature_signature';
  return `${header}.${payload}.${signature}`;
}

export function parseMockToken(token: string | null): string | null {
  if (!token) return null;
  try {
    const parts = token.replace('Bearer ', '').trim().split('.');
    if (parts.length >= 2) {
      const payload = JSON.parse(atob(parts[1]));
      return payload.sub || null;
    }
  } catch (e) {
    return null;
  }
  return null;
}

export interface SimulatedResponse {
  status: number;
  statusText: string;
  body: string;
  logs: string[];
}

export function handleSimulatedRequest(
  method: string,
  urlPath: string,
  headers: Record<string, string>,
  body: string,
  db: MockDatabase,
  updateDb: (newDb: MockDatabase) => void
): SimulatedResponse {
  const logs: string[] = [];
  logs.push(`[Spring Boot Container] Incoming request: ${method} ${urlPath}`);

  // Normalize url & params
  const [path, queryStr] = urlPath.split('?');
  const queryParams = new URLSearchParams(queryStr || '');

  // Extract auth credentials
  const authHeader = headers['Authorization'] || headers['authorization'] || '';
  let activeUser: User | null = null;
  
  if (authHeader) {
    logs.push(`[Security Filter Chain] Found Authorization header. Validating signature...`);
    const username = parseMockToken(authHeader);
    if (username) {
      const user = db.users.find(u => u.username === username);
      if (user) {
        activeUser = user;
        logs.push(`[Security Filter Chain] Authentication successful! User is [${username}]`);
      } else {
        logs.push(`[Security Filter Chain] Token claims user [${username}] but user not found in database.`);
      }
    } else {
      logs.push(`[Security Filter Chain] ERROR: Malformed or expired JWT token signature.`);
    }
  } else {
    logs.push(`[Security Filter Chain] No Authorization token found inside security filter context.`);
  }

  // Auth helper router
  const requiresAuth = !path.startsWith('/api/auth');

  if (requiresAuth && !activeUser) {
    logs.push(`[Security Filter Chain] Access denied for route ${path}. Rejecting with 401 Unauthorized.`);
    const errorBody = {
      timestamp: new Date().toISOString(),
      status: 401,
      error: 'Unauthorized',
      message: 'Full authentication is required to access this resource',
      path: path
    };
    return {
      status: 401,
      statusText: 'Unauthorized',
      body: JSON.stringify(errorBody, null, 2),
      logs
    };
  }

  // API router rules
  try {
    // 1. Authentication Endpoints
    if (path === '/api/auth/register') {
      const data = JSON.parse(body || '{}');
      if (!data.username || !data.email || !data.password) {
        logs.push(`[Validation Exception] Constraint validation failed! Fields username, email, password must not be blank.`);
        return {
          status: 400,
          statusText: 'Bad Request',
          body: JSON.stringify({ error: 'Validation Failed', message: 'username, email, and password properties are required' }, null, 2),
          logs
        };
      }
      
      const exists = db.users.some(u => u.username === data.username || u.email === data.email);
      if (exists) {
        logs.push(`[DuplicateKeyException] Username or Email already exists in the Postgres dynamic index.`);
        return {
          status: 409,
          statusText: 'Conflict',
          body: JSON.stringify({ error: 'ConflictError', message: 'User with this identity already exists.' }, null, 2),
          logs
        };
      }

      const newUser: User = {
        id: db.users.length + 1,
        username: data.username,
        email: data.email
      };

      updateDb({
        ...db,
        users: [...db.users, newUser]
      });

      logs.push(`[UserService] Successfully written new user row {id: ${newUser.id}, username: "${newUser.username}"} inside PostgreSQL.`);
      return {
        status: 201,
        statusText: 'Created',
        body: JSON.stringify(newUser, null, 2),
        logs
      };
    }

    if (path === '/api/auth/login') {
      const data = JSON.parse(body || '{}');
      if (!data.username || !data.password) {
        logs.push(`[Validation Exception] Missing username or password credentials.`);
        return {
          status: 400,
          statusText: 'Bad Request',
          body: JSON.stringify({ error: 'Bad Request', message: 'Please provide credentials.' }, null, 2),
          logs
        };
      }

      const user = db.users.find(u => u.username === data.username);
      if (!user) {
        logs.push(`[BadCredentialsException] Authentication failed for login: ${data.username}`);
        return {
          status: 401,
          statusText: 'Unauthorized',
          body: JSON.stringify({ error: 'Unauthorized', message: 'Bad Credentials. User not found.' }, null, 2),
          logs
        };
      }

      const token = generateMockToken(user.username);
      logs.push(`[AuthenticationManager] Authentication passed! JWT token successfully generated.`);
      return {
        status: 200,
        statusText: 'OK',
        body: JSON.stringify({
          token,
          type: 'Bearer',
          expiresInMs: 86400000,
          user: {
            id: user.id,
            username: user.username,
            email: user.email
          }
        }, null, 2),
        logs
      };
    }

    // 2. Categories Endpoint
    if (path === '/api/categories') {
      if (method === 'GET') {
        logs.push(`[CategoryRepository] Fetched all default system categories. Count: ${db.categories.length}`);
        return {
          status: 200,
          statusText: 'OK',
          body: JSON.stringify(db.categories, null, 2),
          logs
        };
      }
    }

    // 3. Transactions Endpoint
    if (path === '/api/transactions' || path === '/api/transactions/') {
      const currentUserId = activeUser!.id;

      if (method === 'GET') {
        let results = db.transactions.filter(t => t.userId === currentUserId);
        
        // Optional filters
        const categoryIdParam = queryParams.get('categoryId');
        if (categoryIdParam) {
          const catId = parseInt(categoryIdParam);
          results = results.filter(t => t.categoryId === catId);
          logs.push(`[TransactionRepository] Applying relational segment filter categoryId = ${catId}`);
        }

        const typeParam = queryParams.get('type');
        if (typeParam) {
          results = results.filter(t => t.type === typeParam.toUpperCase());
          logs.push(`[TransactionRepository] Applying filter transactionType = ${typeParam}`);
        }

        // Simulating pagination!
        const page = parseInt(queryParams.get('page') || '0');
        const size = parseInt(queryParams.get('size') || '10');
        logs.push(`[TransactionRepository] Querying Pageable requests page = ${page}, size = ${size}`);

        const totalItems = results.length;
        const totalPages = Math.ceil(totalItems / size);
        const pagedResults = results.slice(page * size, (page + 1) * size);

        logs.push(`[TransactionRepository] Query returning ${pagedResults.length} records back.`);
        
        // Let's return a clean payload including pagination structures if requested or simple array
        if (queryParams.has('page')) {
          return {
            status: 200,
            statusText: 'OK',
            body: JSON.stringify({
              content: pagedResults,
              pageNumber: page,
              pageSize: size,
              totalElements: totalItems,
              totalPages: totalPages,
              last: page >= totalPages - 1
            }, null, 2),
            logs
          };
        } else {
          return {
            status: 200,
            statusText: 'OK',
            body: JSON.stringify(results, null, 2),
            logs
          };
        }
      }

      if (method === 'POST') {
        const data = JSON.parse(body || '{}');
        logs.push(`[TransactionService] Beginning transaction persistence validation checks...`);
        
        if (!data.amount || isNaN(Number(data.amount)) || Number(data.amount) <= 0) {
          return {
            status: 400,
            statusText: 'Bad Request',
            body: JSON.stringify({ error: 'Validation Exception', message: 'Amount is mandatory and must be greater than zero' }, null, 2),
            logs
          };
        }

        if (!data.description || data.description.trim() === '') {
          return {
            status: 400,
            statusText: 'Bad Request',
            body: JSON.stringify({ error: 'Validation Exception', message: 'Description is mandatory' }, null, 2),
            logs
          };
        }

        if (!data.categoryId || !db.categories.some(c => c.id === Number(data.categoryId))) {
          return {
            status: 404,
            statusText: 'Not Found',
            body: JSON.stringify({ error: 'Constraint Exception', message: 'Category identifier does not exist.' }, null, 2),
            logs
          };
        }

        const category = db.categories.find(c => c.id === Number(data.categoryId))!;
        
        const newTx: Transaction = {
          id: db.transactions.length > 0 ? Math.max(...db.transactions.map(t => t.id)) + 1 : 1,
          amount: Number(data.amount),
          description: data.description,
          type: category.type,
          categoryId: category.id,
          date: data.date || new Date().toISOString().split('T')[0],
          userId: currentUserId
        };

        const updatedTxs = [...db.transactions, newTx];
        updateDb({
          ...db,
          transactions: updatedTxs
        });

        logs.push(`[TransactionRepository] INSERT row in Postgres table [transactions] id=${newTx.id}`);
        logs.push(`[TransactionService] Successfully verified. Transaction saved!`);

        return {
          status: 201,
          statusText: 'Created',
          body: JSON.stringify(newTx, null, 2),
          logs
        };
      }
    }

    // Single item controller binding mappings /api/transactions/{id}
    if (path.startsWith('/api/transactions/')) {
      const currentUserId = activeUser!.id;
      const idSegments = path.split('/');
      const txId = parseInt(idSegments[idSegments.length - 1]);

      if (isNaN(txId)) {
        return {
          status: 400,
          statusText: 'Bad Request',
          body: JSON.stringify({ error: 'Bad Request', message: 'Transaction ID must be numeric' }, null, 2),
          logs
        };
      }

      const txIndex = db.transactions.findIndex(t => t.id === txId);
      if (txIndex === -1) {
        logs.push(`[TransactionService] ERROR: No transaction record found with ID = ${txId}`);
        return {
          status: 404,
          statusText: 'Not Found',
          body: JSON.stringify({ error: 'Not Found', message: `Transaction with ID ${txId} not found` }, null, 2),
          logs
        };
      }

      const tx = db.transactions[txIndex];
      // Enforce transaction security bounds
      if (tx.userId !== currentUserId) {
        logs.push(`[Security Exception] Access Denied: User id = ${currentUserId} attempted modifying tx id = ${txId} owned by user id = ${tx.userId}`);
        return {
          status: 403,
          statusText: 'Forbidden',
          body: JSON.stringify({ error: 'Forbidden', message: 'You do not have permission to view or edit this resource' }, null, 2),
          logs
        };
      }

      if (method === 'GET') {
        logs.push(`[TransactionRepository] Returned details for transaction id=${txId}`);
        return {
          status: 200,
          statusText: 'OK',
          body: JSON.stringify(tx, null, 2),
          logs
        };
      }

      if (method === 'PUT') {
        const data = JSON.parse(body || '{}');
        logs.push(`[TransactionService] Validating update items for transaction ID = ${txId}`);

        const updatedTx: Transaction = {
          ...tx,
          amount: data.amount ? Number(data.amount) : tx.amount,
          description: data.description ? data.description : tx.description,
          date: data.date ? data.date : tx.date
        };

        if (data.categoryId && db.categories.some(c => c.id === Number(data.categoryId))) {
          const category = db.categories.find(c => c.id === Number(data.categoryId))!;
          updatedTx.categoryId = category.id;
          updatedTx.type = category.type;
        }

        const newTxs = [...db.transactions];
        newTxs[txIndex] = updatedTx;

        updateDb({
          ...db,
          transactions: newTxs
        });

        logs.push(`[TransactionRepository] UPDATE completed for transaction id=${txId}`);
        return {
          status: 200,
          statusText: 'OK',
          body: JSON.stringify(updatedTx, null, 2),
          logs
        };
      }

      if (method === 'DELETE') {
        const updatedTxs = db.transactions.filter(t => t.id !== txId);
        updateDb({
          ...db,
          transactions: updatedTxs
        });

        logs.push(`[TransactionRepository] DELETE successfully dispatched on MySQL/Postgres for entity ID = ${txId}`);
        return {
          status: 204,
          statusText: 'No Content',
          body: '',
          logs
        };
      }
    }

    // 4. Summaries - /api/summary/monthly
    if (path === '/api/summary/monthly') {
      const currentUserId = activeUser!.id;
      const year = parseInt(queryParams.get('year') || '2026');
      const month = parseInt(queryParams.get('month') || '6');

      logs.push(`[SummaryController] Requesting aggregated totals for Year = ${year}, Month = ${month}`);

      // Filter local state transactions by year & month
      const userTxs = db.transactions.filter(t => {
        if (t.userId !== currentUserId) return false;
        try {
          const txDate = new Date(t.date);
          // Month is 0-indexed in JS dates, but 1-indexed in JPA requests!
          return txDate.getFullYear() === year && (txDate.getMonth() + 1) === month;
        } catch (e) {
          return false;
        }
      });

      let totalIncome = 0;
      let totalExpense = 0;

      userTxs.forEach(t => {
        if (t.type === 'INCOME') totalIncome += t.amount;
        if (t.type === 'EXPENSE') totalExpense += t.amount;
      });

      logs.push(`[TransactionRepository] SUM SQL aggregation finished: Income = +${totalIncome}, Expenses = -${totalExpense}`);

      const reportPayload = {
        userId: currentUserId,
        year,
        month,
        totalIncome: Number(totalIncome.toFixed(2)),
        totalExpense: Number(totalExpense.toFixed(2)),
        balance: Number((totalIncome - totalExpense).toFixed(2)),
        transactionCount: userTxs.length
      };

      return {
        status: 200,
        statusText: 'OK',
        body: JSON.stringify(reportPayload, null, 2),
        logs
      };
    }

    // Route not found
    logs.push(`[Spring Boot Router] ERROR: Resource path not resolved [${method} ${path}]`);
    return {
      status: 404,
      statusText: 'Not Found',
      body: JSON.stringify({ error: 'Not Found', message: 'The requested resource URI was not found' }, null, 2),
      logs
    };

  } catch (error: any) {
    logs.push(`[Spring Boot Internal Exception] Trace: ${error.message}`);
    return {
      status: 500,
      statusText: 'Internal Server Error',
      body: JSON.stringify({ error: 'Internal Server Error', message: error.message }, null, 2),
      logs
    };
  }
}
