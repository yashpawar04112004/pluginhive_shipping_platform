import React, { useState } from 'react';
import { Plus, RefreshCw, Mail, ExternalLink, MapPin, Truck } from 'lucide-react';
import { updateOrderStatus } from '../services/api';

export default function OrderList({ orders, onRefresh, onOpenCreateModal, dataSource }) {
  const [updatingId, setUpdatingId] = useState(null);
  const [feedbackMsg, setFeedbackMsg] = useState(null);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    setFeedbackMsg(null);
    try {
      const res = await updateOrderStatus(orderId, newStatus, true);
      setFeedbackMsg(`Order #${orderId} updated to ${newStatus}. ${res.emailNotification ? 'SES Email dispatched!' : ''}`);
      onRefresh();
    } catch (err) {
      alert(`Error updating status: ${err.message}`);
    } finally {
      setUpdatingId(null);
      setTimeout(() => setFeedbackMsg(null), 4000);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">
            <Truck size={20} className="text-primary" />
            Shipments & Orders Ledger
          </h2>
          <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            Data Provider: <span className="mono" style={{ color: 'var(--accent-aws)' }}>{dataSource || 'AWS_DYNAMODB'}</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-secondary btn-sm" onClick={onRefresh}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button className="btn btn-primary" onClick={onOpenCreateModal}>
            <Plus size={16} /> Create Shipment
          </button>
        </div>
      </div>

      {feedbackMsg && (
        <div style={{ 
          background: 'rgba(16, 185, 129, 0.15)', 
          color: '#34D399', 
          borderBottom: '1px solid rgba(16, 185, 129, 0.3)', 
          padding: '0.75rem 1.5rem', 
          fontSize: '0.85rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <Mail size={16} /> {feedbackMsg}
        </div>
      )}

      <div className="table-responsive">
        <table className="data-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Route (Origin → Dest)</th>
              <th>Carrier & Service</th>
              <th>Tracking #</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  No shipments created yet. Click "Create Shipment" to create your first order!
                </td>
              </tr>
            ) : (
              orders.map(order => (
                <tr key={order.orderId}>
                  <td className="mono" style={{ fontWeight: 700, color: 'var(--primary)' }}>
                    {order.orderId}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{order.customerName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{order.customerEmail}</div>
                  </td>
                  <td style={{ fontSize: '0.825rem' }}>
                    <div><MapPin size={12} inline /> {order.origin}</div>
                    <div style={{ color: 'var(--text-muted)' }}>→ {order.destination}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{order.carrier}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{order.serviceLevel} ({order.weightKg} kg)</div>
                  </td>
                  <td className="mono" style={{ fontSize: '0.8rem' }}>
                    {order.trackingNumber}
                  </td>
                  <td>
                    <span className={`status-pill ${order.status}`}>
                      {order.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td>
                    <select
                      className="form-control"
                      style={{ padding: '0.3rem 0.5rem', fontSize: '0.775rem', width: 'auto' }}
                      value={order.status}
                      disabled={updatingId === order.orderId}
                      onChange={(e) => handleStatusChange(order.orderId, e.target.value)}
                    >
                      <option value="LABEL_CREATED">LABEL CREATED</option>
                      <option value="PICKED_UP">PICKED UP</option>
                      <option value="IN_TRANSIT">IN TRANSIT</option>
                      <option value="OUT_FOR_DELIVERY">OUT FOR DELIVERY</option>
                      <option value="DELIVERED">DELIVERED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
