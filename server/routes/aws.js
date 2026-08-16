const express = require('express');
const router = express.Router();
const awsController = require('../controllers/awsController');

router.get('/status', awsController.getAwsStatus);
router.post('/presigned-url', awsController.generatePresignedUrl);
router.get('/documents', awsController.listDocuments);
router.post('/notify-email', awsController.sendEmailNotification);
router.put('/mock-s3-upload', awsController.handleMockS3Upload);

module.exports = router;
