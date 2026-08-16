import React, { useState } from 'react';
import { X, Package, Check } from 'lucide-react';
import { createShipmentOrder } from '../services/api';

export default function CreateShipmentModal({ isOpen, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    origin: 'New York Warehouse, NY 10001',
    destination: '',
    carrier: 'FedEx Express',
    serviceLevel: 'Priority Overnight',
    weightKg: '2.5',
    dimensions: '30x20x15 cm'
  });

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createShipmentOrder(formData);
      onSuccess();
      onClose();
    } catch (err) {
      alert(`Failed to create shipment: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="card-title">
            <Package size={20} style={{ color: 'var(--primary)' }} />
            Create New Shipment Order
          </h3>
          <button className="nav-btn" onClick={onClose} style={{ padding: '0.2rem' }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Customer / Store Name *</label>
              <input
                type="text"
                name="customerName"
                className="form-control"
                placeholder="e.g. Shopify Merchant Store #892"
                required
                value={formData.customerName}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Customer Email (For AWS SES Tracking Updates) *</label>
              <input
                type="email"
                name="customerEmail"
                className="form-control"
                placeholder="merchant@example.com"
                required
                value={formData.customerEmail}
                onChange={handleChange}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Origin Address</label>
                <input
                  type="text"
                  name="origin"
                  className="form-control"
                  value={formData.origin}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Destination Address *</label>
                <input
                  type="text"
                  name="destination"
                  className="form-control"
                  placeholder="e.g. Los Angeles, CA 90001"
                  required
                  value={formData.destination}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Carrier</label>
                <select name="carrier" className="form-control" value={formData.carrier} onChange={handleChange}>
                  <option value="FedEx Express">FedEx Express</option>
                  <option value="UPS Ground">UPS Ground</option>
                  <option value="USPS Priority Mail">USPS Priority Mail</option>
                  <option value="DHL Express">DHL Express Worldwide</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Service Level</label>
                <input
                  type="text"
                  name="serviceLevel"
                  className="form-control"
                  value={formData.serviceLevel}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Weight (kg) *</label>
                <input
                  type="number"
                  step="0.1"
                  name="weightKg"
                  className="form-control"
                  required
                  value={formData.weightKg}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Box Dimensions (L x W x H cm)</label>
                <input
                  type="text"
                  name="dimensions"
                  className="form-control"
                  value={formData.dimensions}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : (
                <>
                  <Check size={16} /> Generate Shipment
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
