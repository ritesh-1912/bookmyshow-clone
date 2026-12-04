const crypto = require('crypto');
const express = require('express');
const Razorpay = require('razorpay');

const router = express.Router();

/**
 * Reads Razorpay credentials from environment variables.
 * The key secret must stay strictly on the server and never be exposed to React.
 */
function getRazorpayCredentials() {
  return {
    keyId: process.env.RAZORPAY_KEY_ID || process.env.REACT_APP_RAZORPAY_KEY_ID,
    keySecret: process.env.RAZORPAY_KEY_SECRET,
  };
}

/**
 * POST /api/payments/create-order
 * Creates a Razorpay order on the server for a movie rental or purchase.
 * Expects JSON body: { amount: number (in INR), currency?: string, receipt?: string }
 */
router.post('/create-order', async (req, res, next) => {
  const { keyId, keySecret } = getRazorpayCredentials();

  if (!keyId || !keySecret) {
    return res.status(503).json({
      error: 'Razorpay server credentials are not configured (set REACT_APP_RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET).',
    });
  }

  const { amount, currency = 'INR', receipt } = req.body || {};
  const numericAmount = Number(amount);

  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    return res.status(400).json({ error: 'A positive payment amount (in INR) is required.' });
  }

  try {
    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    // Razorpay expects amounts in the smallest currency unit (paise for INR)
    const order = await razorpay.orders.create({
      amount: Math.round(numericAmount * 100),
      currency,
      receipt: receipt || `bms_${Date.now()}`,
    });

    return res.status(201).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/payments/verify
 * Verifies the Razorpay Checkout signature using HMAC-SHA256 so payments
 * cannot be spoofed from the browser.
 */
router.post('/verify', (req, res) => {
  const { keySecret } = getRazorpayCredentials();

  if (!keySecret) {
    return res.status(503).json({
      error: 'RAZORPAY_KEY_SECRET is not configured on the server.',
    });
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({
      verified: false,
      error: 'Missing Razorpay verification fields.',
    });
  }

  // Razorpay signs "<order_id>|<payment_id>" with your Razorpay key secret
  const payload = `${razorpay_order_id}|${razorpay_payment_id}`;
  const expectedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(payload)
    .digest('hex');

  const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
  const receivedBuffer = Buffer.from(String(razorpay_signature), 'utf8');

  // Use timing-safe comparison after checking length to avoid leaking signature info
  const isValid =
    expectedBuffer.length === receivedBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, receivedBuffer);

  if (!isValid) {
    return res.status(400).json({
      verified: false,
      error: 'Invalid payment signature.',
    });
  }

  return res.json({
    verified: true,
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
  });
});

module.exports = router;
