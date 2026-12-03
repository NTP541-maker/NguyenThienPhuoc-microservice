const customerBaseUrl = import.meta.env.VITE_CUSTOMER_API_URL || 'http://localhost:8083/api';
const orderBaseUrl = import.meta.env.VITE_ORDER_API_URL || 'http://localhost:8081/api';

async function request(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error('Không kết nối được máy chủ. Vui lòng thử lại sau.');
  }

  if (!response.ok) {
    let message = `Yêu cầu không thành công (${response.status})`;
    try {
      const body = await response.json();
      message = body.message || body.error || message;
      if (body.errors) message = Object.values(body.errors).join('. ');
    } catch {
      // Keep the HTTP status when the server does not return JSON.
    }
    throw new Error(message);
  }

  if (response.status === 204) return null;
  return response.json();
}

export const customerService = {
  getAll: () => request(`${customerBaseUrl}/customers`),
};

export const orderService = {
  create: (order) => request(`${orderBaseUrl}/orders`, {
    method: 'POST',
    body: JSON.stringify(order),
  }),
  getById: (id) => request(`${orderBaseUrl}/orders/${encodeURIComponent(id)}`),
};
