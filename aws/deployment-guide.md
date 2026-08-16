# AWS Deployment & Architecture Manual

This document provides step-by-step instructions for deploying the **PluginHive Logistics & AWS Integration Suite** to Amazon Web Services (AWS).

---

## ☁️ Architecture Blueprint

1. **Frontend (React.js)**:
   - Hosted on **AWS S3 Static Website Hosting** behind **AWS CloudFront (CDN)** or **AWS Amplify / Vercel**.
2. **Backend Engine (Node.js & Express)**:
   - Containerized and deployed on **AWS App Runner**, **AWS Elastic Beanstalk**, or **AWS EC2**.
3. **AWS Managed Cloud Services**:
   - **Amazon S3**: Secure object storage for shipping invoices and labels with Presigned URLs.
   - **Amazon DynamoDB**: NoSQL database for real-time order ledgers and tracking states.
   - **Amazon SES (Simple Email Service)**: Automated email dispatching for shipment state changes.

---

## 🚀 Step 1: AWS S3 Bucket Setup (Document Vault)

1. Open the [AWS S3 Console](https://s3.console.aws.amazon.com/).
2. Click **Create bucket**.
3. Name: `pluginhive-shipping-docs-bucket` (or a custom unique name).
4. Region: Select `us-east-1` (or your preferred region).
5. **CORS Configuration**: Under Permissions -> Cross-origin resource sharing (CORS), paste:
   ```json
   [
     {
       "AllowedHeaders": ["*"],
       "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
       "AllowedOrigins": ["*"],
       "ExposeHeaders": ["ETag"]
     }
   ]
   ```

---

## 🗄️ Step 2: AWS DynamoDB Table Setup (Orders Ledger)

1. Open the [AWS DynamoDB Console](https://console.aws.amazon.com/dynamodbv2/).
2. Click **Create table**.
3. Table name: `PluginHiveOrders`.
4. Partition key (Primary Key): `orderId` (String).
5. Read/write capacity: Select **On-demand**.

---

## ✉️ Step 3: AWS SES (Simple Email Service) Setup

1. Open the [AWS SES Console](https://console.aws.amazon.com/ses/).
2. Under **Verified identities**, click **Create identity**.
3. Select **Email address** and enter your sender email (e.g. `shipping@yourdomain.com`).
4. Check your email inbox and click the verification link sent by AWS.

---

## 🔑 Step 4: IAM Policy & Access Keys

Create an IAM User with the following inline or managed policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::pluginhive-shipping-docs-bucket",
        "arn:aws:s3:::pluginhive-shipping-docs-bucket/*"
      ]
    },
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:Scan",
        "dynamodb:GetItem",
        "dynamodb:PutItem",
        "dynamodb:UpdateItem"
      ],
      "Resource": "arn:aws:dynamodb:*:*:table/PluginHiveOrders"
    },
    {
      "Effect": "Allow",
      "Action": [
        "ses:SendEmail",
        "ses:SendRawEmail"
      ],
      "Resource": "*"
    }
  ]
}
```

Add the generated `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` to your `server/.env` file.

---

## ⚡ Option A: Rapid AWS App Runner Deployment (Backend)

1. Push your repository to GitHub.
2. Go to **AWS App Runner** in the AWS Console.
3. Click **Create Service** -> Connect your GitHub repository.
4. Deployment settings: Select **Node.js 20**.
5. Build command: `cd server && npm install`
6. Start command: `node server/index.js`
7. Environment variables: Add `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `AWS_S3_BUCKET_NAME`, `AWS_DYNAMODB_TABLE_NAME`.
8. Click **Create & Deploy**. AWS App Runner gives you a live HTTPS API URL (e.g. `https://xxx.us-east-1.awsapprunner.com`).

---

## 🌐 Option B: Frontend Deployment (AWS Amplify or Vercel)

- **AWS Amplify**:
  1. Go to AWS Amplify Console -> **Host web app**.
  2. Select GitHub -> Pick your `pluginhive-shipping-platform` repo.
  3. App build settings: Root directory `client`.
  4. Build command: `npm run build`. Build output: `dist`.
  5. Click **Save and Deploy**.

- **Vercel**:
  1. Import project in Vercel -> Root Directory `client`.
  2. Add environment variable `VITE_API_URL` pointing to your deployed AWS backend.
