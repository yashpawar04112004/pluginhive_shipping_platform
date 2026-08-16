# CloudShip Hub - PluginHive AWS Logistics & Shipping Suite

[![React](https://img.shields.io/badge/Frontend-React.js_18-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Node.js](https://img.shields.io/badge/Backend-Node.js_Express-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![AWS](https://img.shields.io/badge/Cloud-AWS_SDK_v3-FF9900?logo=amazon-aws&logoColor=white)](https://aws.amazon.com)
[![Status](https://img.shields.io/badge/Build-Production_Ready-10B981)](#)

A full-stack, enterprise-grade E-Commerce Shipping & Logistics Management Suite built specifically for the **PluginHive** technical interview assessment. Demonstrates real-world application of **React.js**, **Node.js (Express)**, and **AWS Cloud Services** (S3, DynamoDB, SES).

---

## 🌟 Key Features & AWS Capabilities

### 1. ⚛️ React.js Frontend Dashboard (`/client`)
- **Live Shipment Ledger**: Real-time shipment overview, carrier status tracking, and automated updates.
- **Multi-Carrier Rate Engine**: Dynamic shipping rate comparisons across FedEx, UPS, USPS, and DHL.
- **AWS S3 Document Vault**: Direct file uploader using S3 Presigned URLs with document listing & preview.
- **AWS Connectivity Indicator**: Live badge reflecting whether the application is running in **AWS Cloud Mode** or **Local Emulation Mode**.

### 2. 🟢 Node.js Express API Engine (`/server`)
- **Modular RESTful Architecture**: Clean separation of controllers, services, and route handlers.
- **AWS SDK v3 Integration**: Built using `@aws-sdk/client-s3`, `@aws-sdk/lib-dynamodb`, `@aws-sdk/s3-request-presigner`, and `@aws-sdk/client-ses`.
- **Dual-Mode Capability**: Out-of-the-box support for both live AWS accounts and instant local testing (zero setup required).

### 3. ☁️ AWS Cloud Services Integrated
- **Amazon S3**: Secure upload & retrieval of shipping labels/invoices using Presigned URLs.
- **Amazon DynamoDB**: Scalable NoSQL storage for order ledgers and tracking event streams.
- **Amazon SES**: Automated tracking email updates sent to customers upon status changes.
- **AWS Infrastructure as Code**: AWS SAM template (`aws/template.yaml`) and Docker container configuration (`aws/Dockerfile`).

---

## 📐 Architecture Diagram

```mermaid
graph TD
    User([Browser / User]) <-->|React.js SPA| UI[Client Dashboard]
    UI <-->|REST API| API[Node.js / Express Backend]
    
    subgraph AWS Cloud Infrastructure
        API <-->|@aws-sdk/client-s3| S3[(AWS S3 Bucket - Document Vault)]
        API <-->|@aws-sdk/lib-dynamodb| DDB[(AWS DynamoDB - Orders Ledger)]
        API <-->|@aws-sdk/client-ses| SES[AWS SES Email Gateway]
        UI -->|Direct Upload| Presigned[S3 Presigned Upload URL]
    end

    subgraph Local Emulation Layer
        API -.-|Fallback Mode| MockStore[(Local Mock Memory Store)]
    end
```

---

## ⚡ Quickstart Guide (Local Development)

### 1. Clone & Install Dependencies

```bash
# Clone repository
git clone https://github.com/your-username/pluginhive-shipping-platform.git
cd pluginhive-shipping-platform

# Install Server Dependencies
cd server
npm install

# Install Client Dependencies
cd ../client
npm install
```

### 2. Run the Application

Start the Node.js backend and React frontend concurrently:

```bash
# Terminal 1: Start Node.js API Server (Port 5000)
cd server
npm run dev

# Terminal 2: Start React Frontend (Port 3000)
cd client
npm run dev
```

Open your browser at **`http://localhost:3000`** to view the live dashboard!

---

## 🧪 Testing

Run automated backend API unit tests:

```bash
cd server
npm test
```

---

## 🔌 API Endpoints Summary

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health status & AWS execution mode |
| `GET` | `/api/orders` | Fetch all shipping orders (DynamoDB or Mock) |
| `POST` | `/api/orders` | Create a new shipment order |
| `PATCH` | `/api/orders/:id/status` | Update status & dispatch AWS SES email |
| `POST` | `/api/rates/calculate` | Compute multi-carrier shipping rates |
| `POST` | `/api/aws/presigned-url` | Generate S3 presigned upload URL |
| `GET` | `/api/aws/documents` | List uploaded S3 vault documents |
| `GET` | `/api/aws/status` | AWS region, bucket, and table status |

---

## 🚀 AWS Cloud Deployment

For step-by-step instructions on deploying the frontend to S3/CloudFront/Vercel and backend to AWS App Runner/EC2, see the [AWS Deployment Manual](file:///C:/Users/MAHESH/.gemini/antigravity/scratch/pluginhive-shipping-platform/aws/deployment-guide.md).

---

## 👨‍💻 Candidate Information

- **Applicant Name**: Yash Pawar
- **Role Applied**: Software Engineer / Developer
- **Target Company**: PluginHive
- **Submitted Codebase**: React.js, Node.js & AWS Cloud Logistics Suite
