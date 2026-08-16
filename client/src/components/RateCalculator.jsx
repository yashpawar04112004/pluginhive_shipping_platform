import React, { useState } from 'react';
import { Calculator, ArrowRight, ShieldCheck, Clock, DollarSign } from 'lucide-react';
import { calculateShippingRates } from '../services/api';

export default function RateCalculator() {
  const [loading, setLoading] = useState(false);
  const [params, setParams] = useState({
    originZip: '10001',
    destZip: '90001',
    weightKg: '3.5',
    lengthCm: '30',
    widthCm: '20',
    heightCm: '15'
  });
  const [result, setResult] = useState(null);

  const handleCalculate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await calculateShippingRates(params);
      setResult(res);
    } catch (err) {
      alert(`Error calculating rates: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">
          <Calculator size={20} className="text-primary" />
          Multi-Carrier Shipping Rate Comparison Engine
        </h2>
      </div>

      <div style={{ padding: '1.5rem' }}>
        <form onSubmit={handleCalculate} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', alignItems: 'end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Origin ZIP Code</label>
            <input
              type="text"
              className="form-control"
              value={params.originZip}
              onChange={e => setParams({ ...params, originZip: e.target.value })}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Destination ZIP Code</label>
            <input
              type="text"
              className="form-control"
              value={params.destZip}
              onChange={e => setParams({ ...params, destZip: e.target.value })}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Weight (kg)</label>
            <input
              type="number"
              step="0.1"
              className="form-control"
              value={params.weightKg}
              onChange={e => setParams({ ...params, weightKg: e.target.value })}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Dimensions (L x W x H cm)</label>
            <div style={{ display: 'flex', gap: '0.3rem' }}>
              <input
                type="number"
                className="form-control"
                placeholder="L"
                value={params.lengthCm}
                onChange={e => setParams({ ...params, lengthCm: e.target.value })}
              />
              <input
                type="number"
                className="form-control"
                placeholder="W"
                value={params.widthCm}
                onChange={e => setParams({ ...params, widthCm: e.target.value })}
              />
              <input
                type="number"
                className="form-control"
                placeholder="H"
                value={params.heightCm}
                onChange={e => setParams({ ...params, heightCm: e.target.value })}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ height: '42px' }}>
            {loading ? 'Calculating...' : (
              <>
                Compare Rates <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        {result && (
          <div style={{ marginTop: '2rem' }}>
            <div style={{ 
              fontSize: '0.85rem', 
              color: 'var(--text-muted)', 
              marginBottom: '1rem',
              background: 'rgba(31, 41, 55, 0.5)',
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              display: 'flex',
              justify: 'space-between'
            }}>
              <span>Origin ZIP: <strong>{result.query.originZip}</strong> → Destination ZIP: <strong>{result.query.destZip}</strong></span>
              <span>Chargeable Weight: <strong>{result.query.chargeableWeightKg} kg</strong> ({result.query.dimensions})</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
              {result.rates.map(rate => (
                <div 
                  key={rate.id}
                  style={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '10px',
                    padding: '1.25rem',
                    transition: 'var(--transition)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <div>
                      <span style={{ 
                        fontSize: '0.75rem', 
                        fontWeight: 700, 
                        background: 'rgba(59, 130, 246, 0.15)', 
                        color: 'var(--primary)', 
                        padding: '0.2rem 0.5rem', 
                        borderRadius: '4px',
                        textTransform: 'uppercase' 
                      }}>
                        {rate.carrier}
                      </span>
                      <h4 style={{ fontSize: '1rem', fontWeight: 700, marginTop: '0.4rem' }}>{rate.serviceName}</h4>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--accent-success)' }}>
                        ${rate.basePrice}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{rate.currency}</div>
                    </div>
                  </div>

                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Clock size={14} /> Est. Delivery: {rate.deliveryDate} ({rate.estimatedDeliveryDays} Business Days)
                  </div>

                  <ul style={{ listStyle: 'none', fontSize: '0.775rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                    {rate.features.map((feat, i) => (
                      <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <ShieldCheck size={12} style={{ color: 'var(--accent-aws)' }} /> {feat}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
