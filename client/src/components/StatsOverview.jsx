import React from 'react';
import { Package, Truck, CheckCircle2, Database, HardDrive } from 'lucide-react';

export default function StatsOverview({ orders, s3FileCount, awsSource }) {
  const total = orders.length;
  const inTransit = orders.filter(o => o.status === 'IN_TRANSIT' || o.status === 'PICKED_UP').length;
  const delivered = orders.filter(o => o.status === 'DELIVERED').length;

  return (
    <div className="stats-grid">
      <div className="stat-card">
        <div className="stat-icon-bg" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#3B82F6' }}>
          <Package size={24} />
        </div>
        <div>
          <div className="stat-val">{total}</div>
          <div className="stat-lbl">Total Shipments</div>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon-bg" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#F59E0B' }}>
          <Truck size={24} />
        </div>
        <div>
          <div className="stat-val">{inTransit}</div>
          <div className="stat-lbl">Active In-Transit</div>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon-bg" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10B981' }}>
          <CheckCircle2 size={24} />
        </div>
        <div>
          <div className="stat-val">{delivered}</div>
          <div className="stat-lbl">Delivered</div>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon-bg" style={{ background: 'rgba(255, 153, 0, 0.15)', color: '#FF9900' }}>
          <HardDrive size={24} />
        </div>
        <div>
          <div className="stat-val">{s3FileCount} Files</div>
          <div className="stat-lbl">AWS S3 Vault Storage</div>
        </div>
      </div>
    </div>
  );
}
