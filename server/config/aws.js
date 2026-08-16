const { S3Client } = require('@aws-sdk/client-s3');
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient } = require('@aws-sdk/lib-dynamodb');
const { SESClient } = require('@aws-sdk/client-ses');
require('dotenv').config();

const region = process.env.AWS_REGION || 'us-east-1';
const hasAwsCredentials = Boolean(
  process.env.AWS_ACCESS_KEY_ID &&
  process.env.AWS_SECRET_ACCESS_KEY &&
  process.env.AWS_ACCESS_KEY_ID !== 'your-aws-access-key-id'
);

let s3Client = null;
let dynamoDbDocClient = null;
let sesClient = null;

if (hasAwsCredentials) {
  const credentials = {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  };

  s3Client = new S3Client({ region, credentials });

  const rawDynamo = new DynamoDBClient({ region, credentials });
  dynamoDbDocClient = DynamoDBDocumentClient.from(rawDynamo);

  sesClient = new SESClient({ region, credentials });
  console.log(`[AWS Config] AWS SDK v3 initialized in region: ${region}`);
} else {
  console.log('[AWS Config] AWS Credentials not set or using placeholder. Running in AWS Emulation / Local Mode.');
}

module.exports = {
  hasAwsCredentials,
  region,
  s3Client,
  dynamoDbDocClient,
  sesClient,
  bucketName: process.env.AWS_S3_BUCKET_NAME || 'pluginhive-shipping-docs-bucket',
  tableName: process.env.AWS_DYNAMODB_TABLE_NAME || 'PluginHiveOrders',
  senderEmail: process.env.AWS_SES_SENDER_EMAIL || 'shipping@pluginhive-demo.com'
};
