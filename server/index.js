const express = require('express');
const cors = require('cors');
require('dotenv').config();

const orderRoutes = require('./routes/orders');
const rateRoutes = require('./routes/rates');
const awsRoutes = require('./routes/aws');
const { hasAwsCredentials } = require('./config/aws');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'HEALTHY',
    service: 'PluginHive Logistics & AWS Integration Suite API',
    version: '1.0.0',
    awsMode: hasAwsCredentials ? 'AWS_CLOUD_CONNECTED' : 'LOCAL_EMULATION',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/orders', orderRoutes);
app.use('/api/rates', rateRoutes);
app.use('/api/aws', awsRoutes);

// Global 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.url} not found` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err.stack);
  res.status(500).json({ success: false, error: err.message || 'Internal Server Error' });
});

// Start Server
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`🚀 PluginHive Logistics Server running on port ${PORT}`);
    console.log(`📡 Health Check: http://localhost:${PORT}/api/health`);
    console.log(`☁️  AWS Mode: ${hasAwsCredentials ? 'AWS_CLOUD_CONNECTED' : 'LOCAL_EMULATION'}`);
    console.log(`=======================================================`);
  });
}

module.exports = app;
