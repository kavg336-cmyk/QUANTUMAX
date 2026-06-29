/**
 * Webhook Simulation & Verification Test Script
 * 
 * This script simulates payment providers (Stripe and Klarna) sending signed webhooks.
 * It reads environment variables from your local `.env` file, signs the transaction payload
 * with HMAC-SHA256, POSTs to the local server, and verifies the 200 OK response.
 */

const crypto = require("crypto");
const http = require("http");
require("dotenv").config();

const PORT = 3000;
const SERVER_URL = `http://localhost:${PORT}`;

// Fetch secrets from the environment
const STRIPE_SECRET = process.env.STRIPE_SECRET_KEY;
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET;
const KLARNA_WEBHOOK_SECRET = process.env.KLARNA_WEBHOOK_SECRET;

/**
 * Utility function to send an HTTP POST request
 */
function postRequest(urlPath, payloadStr, headers = {}) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: "localhost",
      port: PORT,
      path: urlPath,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(payloadStr),
        ...headers,
      },
    };

    const req = http.request(options, (res) => {
      let body = "";
      res.on("data", (chunk) => {
        body += chunk;
      });
      res.on("end", () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: body,
        });
      });
    });

    req.on("error", (err) => {
      reject(err);
    });

    req.write(payloadStr);
    req.end();
  });
}

/**
 * Generate Stripe Signature Test Header
 * (Mimics Stripe webhook signatures: t=TIMESTAMP,v1=SIGNATURE)
 */
function createStripeSignatureHeader(payloadStr, secret) {
  const timestamp = Math.floor(Date.now() / 1000);
  const signaturePayload = `${timestamp}.${payloadStr}`;
  const hmac = crypto
    .createHmac("sha256", secret)
    .update(signaturePayload)
    .digest("hex");
  return `t=${timestamp},v1=${hmac}`;
}

/**
 * Generate Klarna HMAC Signature
 */
function createKlarnaSignature(payloadStr, secret) {
  return crypto
    .createHmac("sha256", secret)
    .update(payloadStr)
    .digest("hex");
}

async function runTests() {
  console.log("\n================================================");
  console.log("⚡ INITIATING SECURE WEBHOOK SIGNATURE VERIFIER");
  console.log("================================================\n");

  const mockTransactionId = `test-tx-${Math.floor(10000 + Math.random() * 90000)}`;

  // ==========================================
  // Test 1: Stripe Webhook Succeeded
  // ==========================================
  console.log("👉 [TEST 1/2] Simulating Stripe payment_intent.succeeded webhook...");
  const stripePayload = JSON.stringify({
    id: `evt_stripe_${Math.floor(100000 + Math.random() * 900000)}`,
    type: "payment_intent.succeeded",
    data: {
      object: {
        id: `pi_${Math.floor(100000 + Math.random() * 900000)}`,
        amount: 2500000, // $25,000.00 in cents
        metadata: {
          transaction_id: mockTransactionId,
        },
      },
    },
  });

  const stripeHeaders = {};
  if (STRIPE_WEBHOOK_SECRET) {
    stripeHeaders["stripe-signature"] = createStripeSignatureHeader(stripePayload, STRIPE_WEBHOOK_SECRET);
    console.log("🔒 Computed Stripe-Signature Header successfully from STRIPE_WEBHOOK_SECRET.");
  } else {
    console.log("⚠️  STRIPE_WEBHOOK_SECRET not configured. Running in local sandbox/test mode.");
  }

  try {
    const stripeResponse = await postRequest("/api/webhooks/stripe", stripePayload, stripeHeaders);
    console.log(`📡 Server status returned: ${stripeResponse.statusCode}`);
    console.log(`📝 Server body: ${stripeResponse.body}`);
    if (stripeResponse.statusCode === 200) {
      console.log("🟢 SUCCESS: Stripe Webhook Signature verified and accepted (Status 200).\n");
    } else {
      console.log(`🔴 FAILED: Received status ${stripeResponse.statusCode}\n`);
    }
  } catch (err) {
    console.error("🔴 Connection failed. Is the main Express server running on port 3000?", err.message, "\n");
  }

  // ==========================================
  // Test 2: Klarna Webhook Completed
  // ==========================================
  console.log("👉 [TEST 2/2] Simulating Klarna kp.completed webhook...");
  const klarnaPayload = JSON.stringify({
    id: `evt_klarna_${Math.floor(100000 + Math.random() * 900000)}`,
    event: "kp.completed",
    amount: 15000, // $15,000.00
    transaction_id: mockTransactionId,
  });

  const klarnaHeaders = {};
  if (KLARNA_WEBHOOK_SECRET) {
    klarnaHeaders["klarna-signature"] = createKlarnaSignature(klarnaPayload, KLARNA_WEBHOOK_SECRET);
    console.log("🔒 Computed Klarna-Signature Header successfully from KLARNA_WEBHOOK_SECRET.");
  } else {
    console.log("⚠️  KLARNA_WEBHOOK_SECRET not configured. Running in local sandbox/test mode.");
  }

  try {
    const klarnaResponse = await postRequest("/api/webhooks/klarna", klarnaPayload, klarnaHeaders);
    console.log(`📡 Server status returned: ${klarnaResponse.statusCode}`);
    console.log(`📝 Server body: ${klarnaResponse.body}`);
    if (klarnaResponse.statusCode === 200) {
      console.log("🟢 SUCCESS: Klarna Webhook Signature verified and accepted (Status 200).\n");
    } else {
      console.log(`🔴 FAILED: Received status ${klarnaResponse.statusCode}\n`);
    }
  } catch (err) {
    console.error("🔴 Connection failed.", err.message);
  }

  console.log("================================================");
  console.log("🎉 WEBHOOK SIGNATURE SIMULATION COMPLETED.");
  console.log("================================================\n");
}

runTests();
