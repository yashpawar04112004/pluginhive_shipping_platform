// Shipping Rate Calculation Engine

exports.calculateRates = async (req, res) => {
  try {
    const { originZip, destZip, weightKg, lengthCm, widthCm, heightCm } = req.body;

    const weight = parseFloat(weightKg) || 1.0;
    const l = parseFloat(lengthCm) || 20;
    const w = parseFloat(widthCm) || 15;
    const h = parseFloat(heightCm) || 10;

    // Calculate dimensional weight (L * W * H / 5000)
    const dimWeight = (l * w * h) / 5000;
    const chargeableWeight = Math.max(weight, dimWeight);

    // Multipliers based on ZIP code distance proxy
    const baseDistanceFactor = 1.25;

    const rates = [
      {
        id: 'fedex-overnight',
        carrier: 'FedEx',
        serviceName: 'First Overnight',
        estimatedDeliveryDays: 1,
        deliveryDate: new Date(Date.now() + 86400000 * 1).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        basePrice: Number((24.50 * chargeableWeight * baseDistanceFactor).toFixed(2)),
        currency: 'USD',
        features: ['Guaranteed 10:30 AM', 'Real-time GPS Tracking', 'Signature Required']
      },
      {
        id: 'ups-2day',
        carrier: 'UPS',
        serviceName: '2nd Day Air',
        estimatedDeliveryDays: 2,
        deliveryDate: new Date(Date.now() + 86400000 * 2).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        basePrice: Number((14.20 * chargeableWeight * baseDistanceFactor).toFixed(2)),
        currency: 'USD',
        features: ['End of Day Delivery', 'S3 Invoice Storage', 'Free Pickup']
      },
      {
        id: 'usps-priority',
        carrier: 'USPS',
        serviceName: 'Priority Mail Express',
        estimatedDeliveryDays: 2,
        deliveryDate: new Date(Date.now() + 86400000 * 2).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        basePrice: Number((11.80 * chargeableWeight * baseDistanceFactor).toFixed(2)),
        currency: 'USD',
        features: ['Flat Rate Eligible', 'Saturday Delivery Included', 'Po Box Allowed']
      },
      {
        id: 'dhl-express',
        carrier: 'DHL',
        serviceName: 'Express Worldwide',
        estimatedDeliveryDays: 3,
        deliveryDate: new Date(Date.now() + 86400000 * 3).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        basePrice: Number((28.90 * chargeableWeight * baseDistanceFactor).toFixed(2)),
        currency: 'USD',
        features: ['International Express', 'Customs Clearance Included', 'Paperless Label']
      }
    ];

    res.json({
      success: true,
      query: {
        originZip: originZip || '10001',
        destZip: destZip || '90001',
        weightKg: weight,
        chargeableWeightKg: Number(chargeableWeight.toFixed(2)),
        dimensions: `${l}x${w}x${h} cm`
      },
      rates
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
