import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import StatsOverview from './components/StatsOverview';
import OrderList from './components/OrderList';
import CreateShipmentModal from './components/CreateShipmentModal';
import RateCalculator from './components/RateCalculator';
import S3DocumentManager from './components/S3DocumentManager';
import { fetchOrders, fetchAwsStatus, fetchS3Documents } from './services/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [ordersSource, setOrdersSource] = useState('LOCAL_MOCK');
  const [s3Docs, setS3Docs] = useState([]);
  const [s3Source, setS3Source] = useState('LOCAL_MOCK');
  const [awsStatus, setAwsStatus] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [ordersRes, awsRes, s3Res] = await Promise.all([
        fetchOrders().catch(() => ({ orders: [], source: 'OFFLINE' })),
        fetchAwsStatus().catch(() => ({ system: null })),
        fetchS3Documents().catch(() => ({ documents: [], source: 'OFFLINE' }))
      ]);

      if (ordersRes.orders) {
        setOrders(ordersRes.orders);
        setOrdersSource(ordersRes.source);
      }
      if (awsRes.system) {
        setAwsStatus(awsRes.system);
      }
      if (s3Res.documents) {
        setS3Docs(s3Res.documents);
        setS3Source(s3Res.source);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="app-container">
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        awsStatus={awsStatus} 
      />

      <main className="main-content">
        <StatsOverview 
          orders={orders} 
          s3FileCount={s3Docs.length} 
          awsSource={ordersSource} 
        />

        {activeTab === 'orders' && (
          <OrderList 
            orders={orders} 
            onRefresh={loadData}
            onOpenCreateModal={() => setIsModalOpen(true)}
            dataSource={ordersSource}
          />
        )}

        {activeTab === 'rates' && (
          <RateCalculator />
        )}

        {activeTab === 'documents' && (
          <S3DocumentManager 
            s3Documents={s3Docs}
            onRefresh={loadData}
            s3Bucket={awsStatus?.s3Bucket}
            dataSource={s3Source}
          />
        )}
      </main>

      <CreateShipmentModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={loadData}
      />

      <footer className="footer">
        <div>
          PluginHive Submission Project • Developed by <strong>Yash Pawar</strong>
        </div>
        <div style={{ fontSize: '0.75rem', marginTop: '0.25rem', color: 'var(--text-muted)' }}>
          Showcasing <strong>React.js</strong>, <strong>Node.js (Express)</strong>, and <strong>AWS Cloud Infrastructure (S3, DynamoDB, SES)</strong>
        </div>
      </footer>
    </div>
  );
}
