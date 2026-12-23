const API_BASE = import.meta.env.VITE_API_BASE || '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    const error = new Error(data?.error || `Request failed with status ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return data;
}

export const api = {
  health: () => request('/health'),
  bootstrap: () => request('/bootstrap'),
  loginWhatsApp: (countryCode, number) =>
    request('/auth/whatsapp', {
      method: 'POST',
      body: JSON.stringify({ countryCode, number })
    }),
  addInventory: (payload) =>
    request('/inventory', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  restockInventory: (id, amount) =>
    request(`/inventory/${encodeURIComponent(id)}/restock`, {
      method: 'POST',
      body: JSON.stringify(amount ? { amount } : {})
    }),
  addMenuItem: (payload) =>
    request('/menu', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  createBill: (payload) =>
    request('/bills', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  addEmployee: (payload) =>
    request('/employees', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  updateAttendance: (id, status, overtimeHours) =>
    request(`/employees/${encodeURIComponent(id)}/attendance`, {
      method: 'PUT',
      body: JSON.stringify({ status, overtimeHours })
    }),
  dispatchAnalysis: (payload) =>
    request('/analysis/dispatch', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  sendExecutiveSummary: () =>
    request('/summary/executive', {
      method: 'POST'
    }),
  sendTestWhatsApp: () =>
    request('/summary/test', {
      method: 'POST'
    })
};
