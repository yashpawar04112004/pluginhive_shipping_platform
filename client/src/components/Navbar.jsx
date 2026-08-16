import React from 'react';
import { Package, Cloud, Calculator, FileText, Layers } from 'lucide-react';
import AwsStatusBadge from './AwsStatusBadge';

export default function Navbar({ activeTab, setActiveTab, awsStatus }) {
  return (
    <header className="navbar">
      <div className="nav-content">
        <div className="brand">
          <div className="brand-icon">
            <Package size={24} color="#FFFFFF" />
          </div>
          <div>
            <div className="brand-title">CloudShip Hub</div>
            <div className="brand-subtitle">PluginHive AWS Logistics Suite</div>
          </div>
        </div>

        <nav className="nav-links">
          <button 
            className={`nav-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <Layers size={18} />
            Shipments & Orders
          </button>

          <button 
            className={`nav-btn ${activeTab === 'rates' ? 'active' : ''}`}
            onClick={() => setActiveTab('rates')}
          >
            <Calculator size={18} />
            Rate Calculator
          </button>

          <button 
            className={`nav-btn ${activeTab === 'documents' ? 'active' : ''}`}
            onClick={() => setActiveTab('documents')}
          >
            <FileText size={18} />
            AWS S3 Vault
          </button>
        </nav>

        <AwsStatusBadge awsStatus={awsStatus} />
      </div>
    </header>
  );
}
