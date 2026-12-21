const crypto = require('crypto');
const express = require('express');
const Razorpay = require('razorpay');

const router = express.Router();
const prices = new Map([['rent', 14900], ['buy', 49900]]);
// Single-instance test demo. Expired or lost orders must never grant access.
const orders = new Map();
const lifetime = 30 * 60_000;

router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  const key = process.env.RAZORPAY_KEY_ID || process.env.REACT_APP_RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key?.startsWith('rzp_test_') || !secret) {
    return res.status(503).json({ error: 'Test checkout unavailable.' });
  }
  for (const [id, order] of orders) {
    if (order.expires <= Date.now()) orders.delete(id);
  }
  res.locals.gateway = new Razorpay({key_id: key, key_secret: secret});
  res.locals.key = key;
  next();
});

router.post('/create-order', async (req, res, next) => {
  const {movieId, action} = req.body || {};
  const amount = prices.get(action);
  if (!amount || !Number.isSafeInteger(movieId) || movieId < 1 || movieId > 9999999999) {
    return res.status(400).json({error: 'Invalid movie or purchase type.'});
  }
  if (orders.size >= 200) return res.sendStatus(503);
  try {
    const order = await res.locals.gateway.orders.create({
      amount, currency: 'INR', receipt: crypto.randomUUID(),
      notes: {movieId: String(movieId), action},
    });
    if (!order.id || order.amount !== amount || order.currency !== 'INR' || orders.size >= 200) {
      return res.sendStatus(502);
    }
    orders.set(order.id, {amount, expires: Date.now() + lifetime});
    res.status(201).json({orderId: order.id, amount, currency: 'INR', keyId: res.locals.key});
  } catch (error) { next(error); }
});

router.post('/verify', async (req, res, next) => {
  const {razorpay_order_id: id, razorpay_payment_id: payment, razorpay_signature: signature} = req.body || {};
  const order = orders.get(id);
  if (!order || typeof payment !== 'string' || !/^pay_[a-zA-Z0-9]+$/.test(payment) ||
      typeof signature !== 'string' || !/^[a-f0-9]{64}$/.test(signature)) {
    return res.status(400).json({verified: false});
  }
  const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(id + '|' + payment).digest();
  if (!crypto.timingSafeEqual(expected, Buffer.from(signature, 'hex'))) {
    return res.status(400).json({verified: false});
  }
  if (order.verifying) return res.sendStatus(409);
  order.verifying = true;
  try {
    const result = await res.locals.gateway.payments.fetch(payment);
    if (result.order_id !== id || result.id !== payment || result.status !== 'captured' ||
        result.amount !== order.amount || result.currency !== 'INR' || order.expires <= Date.now()) {
      return res.status(409).json({verified: false});
    }
    orders.delete(id);
    res.json({verified: true, orderId: id, paymentId: payment});
  } catch (error) { next(error); }
  finally { order.verifying = false; }
});

module.exports = router;
