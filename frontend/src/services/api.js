const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/$/, '');

async function request(endpoint, options = {}) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    throw new Error(
      'Unable to reach the server. Please make sure the backend is running on http://localhost:5000.'
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // Non-JSON response fallback
  }

  if (!response.ok) {
    const message = data?.message || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export function fetchSummary(month) {
  const query = month ? `?month=${encodeURIComponent(month)}` : '';
  return request(`/transactions/summary${query}`);
}

export function fetchTransactions(filters = {}) {
  const params = new URLSearchParams();
  if (filters.type) params.set('type', filters.type);
  if (filters.category) params.set('category', filters.category);
  if (filters.date) {
    params.set('date', filters.date);
  } else if (filters.month) {
    params.set('month', filters.month);
  }

  const queryString = params.toString();
  return request(`/transactions${queryString ? `?${queryString}` : ''}`);
}

export function createTransaction(payload) {
  return request('/transactions', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateTransaction(id, payload) {
  return request(`/transactions/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteTransaction(id) {
  return request(`/transactions/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function fetchBudget(month) {
  return request(`/budgets/${encodeURIComponent(month)}`);
}

export function saveBudget(month, amount) {
  return request(`/budgets/${encodeURIComponent(month)}`, {
    method: 'PUT',
    body: JSON.stringify({ amount }),
  });
}
