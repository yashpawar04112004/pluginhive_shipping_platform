const awsService = require('../services/awsService');

// Get all orders
exports.getAllOrders = async (req, res) => {
  try {
    const result = await awsService.getAllOrders();
    res.json({
      success: true,
      source: result.source,
      count: result.data.length,
      orders: result.data
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get single order by ID
exports.getOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;
    const result = await awsService.getOrderById(orderId);
    if (!result.data) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    res.json({
      success: true,
      source: result.source,
      order: result.data
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Create new shipment order
exports.createOrder = async (req, res) => {
  try {
    const { customerName, customerEmail, origin, destination, carrier, serviceLevel, weightKg, dimensions } = req.body;
    
    if (!customerName || !destination || !weightKg) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing required shipment details: customerName, destination, weightKg' 
      });
    }

    const result = await awsService.createOrder({
      customerName,
      customerEmail: customerEmail || 'customer@example.com',
      origin: origin || 'Main Warehouse, USA',
      destination,
      carrier: carrier || 'PluginHive Carrier Network',
      serviceLevel: serviceLevel || 'Standard Express',
      weightKg: parseFloat(weightKg),
      dimensions: dimensions || '25x20x15 cm'
    });

    // Optionally send email notification via AWS SES
    if (customerEmail) {
      await awsService.sendTrackingEmail(
        customerEmail, 
        result.data.orderId, 
        result.data.trackingNumber, 
        result.data.status
      );
    }

    res.status(201).json({
      success: true,
      source: result.source,
      message: 'Shipment order created successfully',
      order: result.data
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update order status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, notifyCustomer } = req.body;

    const allowedStatuses = ['LABEL_CREATED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed statuses: ${allowedStatuses.join(', ')}`
      });
    }

    const result = await awsService.updateOrderStatus(orderId, status);
    if (!result.data) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    let emailNotification = null;
    if (notifyCustomer && result.data.customerEmail) {
      emailNotification = await awsService.sendTrackingEmail(
        result.data.customerEmail,
        orderId,
        result.data.trackingNumber,
        status
      );
    }

    res.json({
      success: true,
      source: result.source,
      message: `Order status updated to ${status}`,
      order: result.data,
      emailNotification
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
