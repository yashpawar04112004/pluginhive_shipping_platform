// API Service for Client-Server & AWS Integration

const API_BASE = '/api';

export async function fetchHealth() {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) throw new Error('Failed to fetch backend health status');
  return res.json();
}

export async function fetchAwsStatus() {
  const res = await fetch(`${API_BASE}/aws/status`);
  if (!res.ok) throw new Error('Failed to fetch AWS status');
  return res.json();
}

export async function fetchOrders() {
  const res = await fetch(`${API_BASE}/orders`);
  if (!res.ok) throw new Error('Failed to fetch orders');
  return res.json();
}

export async function createShipmentOrder(orderData) {
  const res = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderData)
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to create shipment order');
  }
  return res.json();
}

export async function updateOrderStatus(orderId, status, notifyCustomer = true) {
  const res = await fetch(`${API_BASE}/orders/${orderId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, notifyCustomer })
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Failed to update order status');
  }
  return res.json();
}

export async function calculateShippingRates(params) {
  const res = await fetch(`${API_BASE}/rates/calculate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  });
  if (!res.ok) throw new Error('Failed to calculate rates');
  return res.json();
}

export async function fetchS3Documents() {
  const res = await fetch(`${API_BASE}/aws/documents`);
  if (!res.ok) throw new Error('Failed to fetch S3 documents');
  return res.json();
}

export async function generatePresignedUrl(fileName, contentType = 'application/pdf') {
  const res = await fetch(`${API_BASE}/aws/presigned-url`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileName, contentType })
  });
  if (!res.ok) throw new Error('Failed to generate presigned upload URL');
  return res.json();
}

export async function uploadToPresignedUrl(uploadUrl, file) {
  const isMockUrl = uploadUrl.includes('/api/aws/mock-s3-upload');
  
  if (isMockUrl) {
    const res = await fetch(uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': file.type || 'application/pdf' },
      body: file
    });
    return res.json();
  } else {
    const res = await fetch(uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': file.type || 'application/pdf' },
      body: file
    });
    if (!res.ok) throw new Error('Direct S3 upload failed');
    return { success: true, directS3: true };
  }
}
