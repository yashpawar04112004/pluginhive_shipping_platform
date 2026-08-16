const { 
  hasAwsCredentials, 
  s3Client, 
  dynamoDbDocClient, 
  sesClient, 
  bucketName, 
  tableName, 
  senderEmail 
} = require('../config/aws');
const { PutObjectCommand, ListObjectsV2Command, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { ScanCommand, PutCommand, GetCommand, UpdateCommand, DeleteCommand } = require('@aws-sdk/lib-dynamodb');
const { SendEmailCommand } = require('@aws-sdk/client-ses');
const { mockOrders, mockS3Files, mockSentEmails } = require('./mockStorage');

// Helper to format S3 byte sizes
function formatBytes(bytes, decimals = 1) {
  if (!bytes || bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

class AwsService {
  /**
   * DynamoDB Operations
   */
  async getAllOrders() {
    if (hasAwsCredentials && dynamoDbDocClient) {
      try {
        const command = new ScanCommand({ TableName: tableName });
        const result = await dynamoDbDocClient.send(command);
        return { source: 'AWS_DYNAMODB', data: result.Items || [] };
      } catch (err) {
        console.warn('[AWS Service] DynamoDB scan failed, using local mock data:', err.message);
      }
    }
    return { source: 'LOCAL_MOCK', data: mockOrders };
  }

  async getOrderById(orderId) {
    if (hasAwsCredentials && dynamoDbDocClient) {
      try {
        const command = new GetCommand({ TableName: tableName, Key: { orderId } });
        const result = await dynamoDbDocClient.send(command);
        if (result.Item) return { source: 'AWS_DYNAMODB', data: result.Item };
      } catch (err) {
        console.warn('[AWS Service] DynamoDB get failed, using local mock data:', err.message);
      }
    }
    const order = mockOrders.find(o => o.orderId === orderId);
    return { source: 'LOCAL_MOCK', data: order || null };
  }

  async createOrder(orderData) {
    const newOrder = {
      orderId: `PH-ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      trackingNumber: `PH-TRK-${Math.floor(10000000 + Math.random() * 90000000)}`,
      status: orderData.status || 'LABEL_CREATED',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      documents: [],
      ...orderData
    };

    if (hasAwsCredentials && dynamoDbDocClient) {
      try {
        const command = new PutCommand({ TableName: tableName, Item: newOrder });
        await dynamoDbDocClient.send(command);
        return { source: 'AWS_DYNAMODB', data: newOrder };
      } catch (err) {
        console.warn('[AWS Service] DynamoDB put failed, saving to local mock storage:', err.message);
      }
    }

    mockOrders.unshift(newOrder);
    return { source: 'LOCAL_MOCK', data: newOrder };
  }

  async updateOrderStatus(orderId, status) {
    const updatedAt = new Date().toISOString();

    if (hasAwsCredentials && dynamoDbDocClient) {
      try {
        const command = new UpdateCommand({
          TableName: tableName,
          Key: { orderId },
          UpdateExpression: 'set #st = :s, updatedAt = :u',
          ExpressionAttributeNames: { '#st': 'status' },
          ExpressionAttributeValues: { ':s': status, ':u': updatedAt },
          ReturnValues: 'ALL_NEW'
        });
        const result = await dynamoDbDocClient.send(command);
        return { source: 'AWS_DYNAMODB', data: result.Attributes };
      } catch (err) {
        console.warn('[AWS Service] DynamoDB update failed, updating local mock:', err.message);
      }
    }

    const order = mockOrders.find(o => o.orderId === orderId);
    if (order) {
      order.status = status;
      order.updatedAt = updatedAt;
      return { source: 'LOCAL_MOCK', data: order };
    }
    return { source: 'LOCAL_MOCK', data: null };
  }

  /**
   * AWS S3 Operations
   */
  async generatePresignedUploadUrl(fileName, contentType = 'application/pdf') {
    const key = `labels/${Date.now()}_${fileName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

    if (hasAwsCredentials && s3Client) {
      try {
        const command = new PutObjectCommand({
          Bucket: bucketName,
          Key: key,
          ContentType: contentType
        });
        const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 });
        const fileUrl = `https://${bucketName}.s3.${process.env.AWS_REGION || 'us-east-1'}.amazonaws.com/${key}`;

        return {
          source: 'AWS_S3',
          uploadUrl,
          key,
          fileUrl,
          expiresInSeconds: 3600
        };
      } catch (err) {
        console.warn('[AWS Service] S3 Presigned URL creation failed, using mock presigned response:', err.message);
      }
    }

    const mockUploadUrl = `http://localhost:${process.env.PORT || 5000}/api/aws/mock-s3-upload?key=${encodeURIComponent(key)}`;
    const mockFileUrl = `https://${bucketName}.s3.amazonaws.com/${key}`;

    return {
      source: 'LOCAL_MOCK',
      uploadUrl: mockUploadUrl,
      key,
      fileUrl: mockFileUrl,
      expiresInSeconds: 3600
    };
  }

  async listS3Documents() {
    if (hasAwsCredentials && s3Client) {
      try {
        const command = new ListObjectsV2Command({ Bucket: bucketName, MaxKeys: 100 });
        const response = await s3Client.send(command);
        const files = (response.Contents || []).map(item => ({
          key: item.Key,
          fileName: item.Key.split('/').pop(),
          size: item.Size,
          formattedSize: formatBytes(item.Size),
          lastModified: item.LastModified.toISOString(),
          url: `https://${bucketName}.s3.${process.env.AWS_REGION || 'us-east-1'}.amazonaws.com/${item.Key}`
        }));
        return { source: 'AWS_S3', bucket: bucketName, data: files };
      } catch (err) {
        console.warn('[AWS Service] S3 ListObjects failed, returning mock files:', err.message);
      }
    }

    return { source: 'LOCAL_MOCK', bucket: bucketName, data: mockS3Files };
  }

  /**
   * AWS SES Operations
   */
  async sendTrackingEmail(recipientEmail, orderId, trackingNumber, status) {
    const subject = `Package Status Update: Order #${orderId}`;
    const bodyText = `Hello,\n\nYour order #${orderId} status has been updated to: ${status}.\nTracking Number: ${trackingNumber}\n\nThank you for choosing PluginHive Logistics.`;

    if (hasAwsCredentials && sesClient) {
      try {
        const command = new SendEmailCommand({
          Destination: { ToAddresses: [recipientEmail] },
          Message: {
            Body: { Text: { Data: bodyText } },
            Subject: { Data: subject }
          },
          Source: senderEmail
        });
        const response = await sesClient.send(command);
        return {
          source: 'AWS_SES',
          messageId: response.MessageId,
          recipient: recipientEmail,
          status: 'SENT'
        };
      } catch (err) {
        console.warn('[AWS Service] SES Email dispatch failed, logging to local mock list:', err.message);
      }
    }

    const mockEmail = {
      messageId: `ses-msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      recipient: recipientEmail,
      subject,
      bodyText,
      sentAt: new Date().toISOString(),
      status: 'SIMULATED_SUCCESS'
    };
    mockSentEmails.unshift(mockEmail);

    return {
      source: 'LOCAL_MOCK',
      ...mockEmail
    };
  }

  getSystemStatus() {
    return {
      awsMode: hasAwsCredentials ? 'AWS_CLOUD_CONNECTED' : 'LOCAL_EMULATION',
      region: process.env.AWS_REGION || 'us-east-1',
      s3Bucket: bucketName,
      dynamoDbTable: tableName,
      sesSender: senderEmail,
      hasAwsAccessKey: Boolean(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_ACCESS_KEY_ID !== 'your-aws-access-key-id')
    };
  }
}

module.exports = new AwsService();
