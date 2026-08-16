// In-Memory Storage Engine for Local Demo / Development Mode
// Seamlessly emulates AWS DynamoDB and S3 bucket behavior when running locally.

const mockOrders = [
  {
    orderId: "PH-ORD-9021",
    customerName: "Acme Logistics Corp",
    customerEmail: "logistics@acme.com",
    origin: "New York, NY 10001",
    destination: "Los Angeles, CA 90001",
    carrier: "FedEx Express",
    serviceLevel: "Priority Overnight",
    weightKg: 4.5,
    dimensions: "30x20x15 cm",
    status: "IN_TRANSIT",
    trackingNumber: "PH-TRK-78492019",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    documents: [
      {
        fileName: "label_PH-ORD-9021.pdf",
        key: "labels/label_PH-ORD-9021.pdf",
        uploadedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        size: "142 KB",
        url: "https://pluginhive-shipping-docs-bucket.s3.us-east-1.amazonaws.com/labels/label_PH-ORD-9021.pdf"
      }
    ]
  },
  {
    orderId: "PH-ORD-9022",
    customerName: "Shopify Store #412",
    customerEmail: "orders@store412.com",
    origin: "Chicago, IL 60601",
    destination: "Miami, FL 33101",
    carrier: "UPS Ground",
    serviceLevel: "Standard Ground",
    weightKg: 1.2,
    dimensions: "20x15x10 cm",
    status: "DELIVERED",
    trackingNumber: "PH-TRK-99182304",
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    documents: [
      {
        fileName: "label_PH-ORD-9022.pdf",
        key: "labels/label_PH-ORD-9022.pdf",
        uploadedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
        size: "128 KB",
        url: "https://pluginhive-shipping-docs-bucket.s3.us-east-1.amazonaws.com/labels/label_PH-ORD-9022.pdf"
      },
      {
        fileName: "customs_invoice_9022.pdf",
        key: "invoices/customs_invoice_9022.pdf",
        uploadedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
        size: "210 KB",
        url: "https://pluginhive-shipping-docs-bucket.s3.us-east-1.amazonaws.com/invoices/customs_invoice_9022.pdf"
      }
    ]
  },
  {
    orderId: "PH-ORD-9023",
    customerName: "WooCommerce Merchant",
    customerEmail: "merchant@woo-shop.io",
    origin: "Seattle, WA 98101",
    destination: "Austin, TX 78701",
    carrier: "USPS Priority Mail",
    serviceLevel: "2-Day Commercial",
    weightKg: 8.0,
    dimensions: "40x30x25 cm",
    status: "LABEL_CREATED",
    trackingNumber: "PH-TRK-11029384",
    createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 3).toISOString(),
    documents: []
  }
];

const mockS3Files = [
  {
    key: "labels/label_PH-ORD-9021.pdf",
    fileName: "label_PH-ORD-9021.pdf",
    size: 145408,
    lastModified: new Date(Date.now() - 86400000 * 2).toISOString(),
    contentType: "application/pdf",
    url: "https://pluginhive-shipping-docs-bucket.s3.us-east-1.amazonaws.com/labels/label_PH-ORD-9021.pdf"
  },
  {
    key: "labels/label_PH-ORD-9022.pdf",
    fileName: "label_PH-ORD-9022.pdf",
    size: 131072,
    lastModified: new Date(Date.now() - 86400000 * 5).toISOString(),
    contentType: "application/pdf",
    url: "https://pluginhive-shipping-docs-bucket.s3.us-east-1.amazonaws.com/labels/label_PH-ORD-9022.pdf"
  },
  {
    key: "invoices/customs_invoice_9022.pdf",
    fileName: "customs_invoice_9022.pdf",
    size: 215040,
    lastModified: new Date(Date.now() - 86400000 * 5).toISOString(),
    contentType: "application/pdf",
    url: "https://pluginhive-shipping-docs-bucket.s3.us-east-1.amazonaws.com/invoices/customs_invoice_9022.pdf"
  }
];

const mockSentEmails = [];

module.exports = {
  mockOrders,
  mockS3Files,
  mockSentEmails
};
