const awsService = require('../services/awsService');

// Get current AWS service configuration and connectivity status
exports.getAwsStatus = (req, res) => {
  try {
    const status = awsService.getSystemStatus();
    res.json({
      success: true,
      system: status
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Generate S3 Presigned Upload URL for shipping labels / invoices
exports.generatePresignedUrl = async (req, res) => {
  try {
    const { fileName, contentType } = req.body;
    if (!fileName) {
      return res.status(400).json({ success: false, message: 'fileName is required' });
    }

    const result = await awsService.generatePresignedUploadUrl(fileName, contentType);
    res.json({
      success: true,
      source: result.source,
      uploadUrl: result.uploadUrl,
      key: result.key,
      fileUrl: result.fileUrl,
      expiresInSeconds: result.expiresInSeconds
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// List documents stored in AWS S3 (or mock S3)
exports.listDocuments = async (req, res) => {
  try {
    const result = await awsService.listS3Documents();
    res.json({
      success: true,
      source: result.source,
      bucket: result.bucket,
      count: result.data.length,
      documents: result.data
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Send tracking update notification via AWS SES
exports.sendEmailNotification = async (req, res) => {
  try {
    const { recipientEmail, orderId, trackingNumber, status } = req.body;
    if (!recipientEmail || !orderId) {
      return res.status(400).json({ success: false, message: 'recipientEmail and orderId are required' });
    }

    const result = await awsService.sendTrackingEmail(
      recipientEmail,
      orderId,
      trackingNumber || 'PH-TRK-DEMO',
      status || 'IN_TRANSIT'
    );

    res.json({
      success: true,
      notification: result
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Mock S3 Upload Endpoint for local testing when AWS credentials are not set
exports.handleMockS3Upload = (req, res) => {
  const { key } = req.query;
  res.json({
    success: true,
    message: 'Local mock S3 upload received successfully',
    key: key || 'mock-key',
    uploadedAt: new Date().toISOString()
  });
};
