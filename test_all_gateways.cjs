/**
 * Comprehensive Gateway & Webhook Reconciliation Verifier
 * 
 * This script tests the full end-to-end payment lifecycle for:
 * 1. Stripe Card Payments
 * 2. Klarna Instant Payments
 * 3. Direct Bank Transfers (IBAN)
 * 
 * It registers a pending top-up for each gateway method, extracts the generated
 * transaction ID, computes the correct cryptographic signatures, and POSTs to
 * the respective webhook endpoints to verify successful offline settlement.
 */

const crypto = require("crypto");
const http = require("http");
require("dotenv").config();

const PORT = 3000;

// Fetch secrets from the environment
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || "whsec_stripe_dev_secret_key";
const KLARNA_WEBHOOK_SECRET = process.env.KLARNA_WEBHOOK_SECRET || "klarna_secret_dev_key";
const IBAN_WEBHOOK_SECRET = process.env.IBAN_WEBHOOK_SECRET || "iban_secret_dev_key";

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

/**
 * Generate IBAN HMAC Signature
 */
function createIbanSignature(payloadStr, secret) {
  return crypto
    .createHmac("sha256", secret)
    .update(payloadStr)
    .digest("hex");
}

async function runTests() {
  console.log("\n=======================================================");
  console.log("🌌 INITIATING END-TO-END GATEWAY RECONCILIATION TEST");
  console.log("=======================================================\n");

  // =======================================================
  // 1. STRIPE CARD PAYMENT RECONCILIATION TEST
  // =======================================================
  console.log("👉 [TEST 1/3] Testing Stripe Card Webhook Flow...");
  try {
    // Phase A: Register pending Stripe top-up
    console.log("   [Phase A] Registering Pending Stripe top-up of $250.00...");
    const stripeRegisterPayload = JSON.stringify({
      action: "topup",
      method: "stripe",
      amount: "250",
      sandboxMode: true,
      exchangeId: "binance"
    });

    const registerRes = await postRequest("/api/portfolio/gateway", stripeRegisterPayload);
    if (registerRes.statusCode !== 200) {
      throw new Error(`Failed to register Stripe transaction: Server returned ${registerRes.statusCode}`);
    }

    const regData = JSON.parse(registerRes.body);
    const redirectUrl = regData.redirectUrl;
    const match = redirectUrl.match(/[?&]tx=([^&]+)/);
    if (!match) {
      throw new Error("Could not parse transaction ID from Stripe redirect URL.");
    }
    const stripeTxId = match[1];
    console.log(`   [Phase A] Pending Stripe transaction generated successfully. ID: ${stripeTxId}`);

    // Phase B: Send secure webhook to reconcile
    console.log(`   [Phase B] Compiling signed Stripe webhook for transaction ${stripeTxId}...`);
    const stripeWebhookPayload = JSON.stringify({
      id: `evt_stripe_test_${Math.floor(100000 + Math.random() * 900000)}`,
      type: "payment_intent.succeeded",
      data: {
        object: {
          id: `pi_test_${Math.floor(100000 + Math.random() * 900000)}`,
          amount: 25000, // $250.00 in cents
          metadata: {
            transaction_id: stripeTxId
          }
        }
      }
    });

    const stripeHeaders = {};
    if (process.env.STRIPE_WEBHOOK_SECRET) {
      stripeHeaders["stripe-signature"] = createStripeSignatureHeader(stripeWebhookPayload, process.env.STRIPE_WEBHOOK_SECRET);
      console.log("   🔒 Computed stripe-signature header using live secret.");
    } else {
      stripeHeaders["stripe-signature"] = createStripeSignatureHeader(stripeWebhookPayload, STRIPE_WEBHOOK_SECRET);
      console.log("   ⚠️  Using dev sandbox Stripe secret for signature verification.");
    }

    const webhookRes = await postRequest("/api/webhooks/stripe", stripeWebhookPayload, stripeHeaders);
    console.log(`   [Phase B] Webhook Response Status: ${webhookRes.statusCode}`);
    console.log(`   [Phase B] Webhook Response Body: ${webhookRes.body}`);

    const webhookData = JSON.parse(webhookRes.body);
    if (webhookRes.statusCode === 200 && webhookData.settled) {
      console.log("🟢 STRIPE CARD RECONCILIATION SUCCESSFUL!\n");
    } else {
      console.log("🔴 STRIPE CARD RECONCILIATION FAILED!\n");
    }
  } catch (err) {
    console.error("❌ Error during Stripe test:", err.message, "\n");
  }

  // =======================================================
  // 2. KLARNA INSTANT PAYMENT RECONCILIATION TEST
  // =======================================================
  console.log("👉 [TEST 2/3] Testing Klarna Instant Webhook Flow...");
  try {
    // Phase A: Register pending Klarna top-up
    console.log("   [Phase A] Registering Pending Klarna top-up of $350.00...");
    const klarnaRegisterPayload = JSON.stringify({
      action: "topup",
      method: "klarna",
      amount: "350",
      sandboxMode: true,
      exchangeId: "coinbase"
    });

    const registerRes = await postRequest("/api/portfolio/gateway", klarnaRegisterPayload);
    if (registerRes.statusCode !== 200) {
      throw new Error(`Failed to register Klarna transaction: Server returned ${registerRes.statusCode}`);
    }

    const regData = JSON.parse(registerRes.body);
    const redirectUrl = regData.redirectUrl;
    const match = redirectUrl.match(/[?&]tx=([^&]+)/);
    if (!match) {
      throw new Error("Could not parse transaction ID from Klarna redirect URL.");
    }
    const klarnaTxId = match[1];
    console.log(`   [Phase A] Pending Klarna transaction generated successfully. ID: ${klarnaTxId}`);

    // Phase B: Send secure webhook to reconcile
    console.log(`   [Phase B] Compiling signed Klarna webhook for transaction ${klarnaTxId}...`);
    const klarnaWebhookPayload = JSON.stringify({
      id: `evt_klarna_test_${Math.floor(100000 + Math.random() * 900000)}`,
      event: "kp.completed",
      amount: 350,
      transaction_id: klarnaTxId
    });

    const klarnaHeaders = {};
    if (process.env.KLARNA_WEBHOOK_SECRET) {
      klarnaHeaders["klarna-signature"] = createKlarnaSignature(klarnaWebhookPayload, process.env.KLARNA_WEBHOOK_SECRET);
      console.log("   🔒 Computed klarna-signature header using live secret.");
    } else {
      klarnaHeaders["klarna-signature"] = createKlarnaSignature(klarnaWebhookPayload, KLARNA_WEBHOOK_SECRET);
      console.log("   ⚠️  Using dev sandbox Klarna secret for signature verification.");
    }

    const webhookRes = await postRequest("/api/webhooks/klarna", klarnaWebhookPayload, klarnaHeaders);
    console.log(`   [Phase B] Webhook Response Status: ${webhookRes.statusCode}`);
    console.log(`   [Phase B] Webhook Response Body: ${webhookRes.body}`);

    const webhookData = JSON.parse(webhookRes.body);
    if (webhookRes.statusCode === 200 && webhookData.settled) {
      console.log("🟢 KLARNA INSTANT RECONCILIATION SUCCESSFUL!\n");
    } else {
      console.log("🔴 KLARNA INSTANT RECONCILIATION FAILED!\n");
    }
  } catch (err) {
    console.error("❌ Error during Klarna test:", err.message, "\n");
  }

  // =======================================================
  // 3. DIRECT BANK TRANSFER (IBAN) RECONCILIATION TEST
  // =======================================================
  console.log("👉 [TEST 3/3] Testing Direct Bank Transfer (IBAN) Webhook Flow...");
  try {
    // Generate mathematically valid IBAN (passes Mod-97 checksum)
    const baseAccount = "370400440532013000";
    const baseAndLetters = baseAccount + "1314" + "00"; // DE converted to 1314
    const mod = BigInt(baseAndLetters) % 97n;
    let checksum = (98n - mod) % 97n;
    if (checksum === 0n) checksum = 97n;
    const checksumStr = String(checksum).padStart(2, '0');
    const validIban = `DE${checksumStr}${baseAccount}`;
    
    console.log(`   [Phase A] Dynamically computed valid IBAN: ${validIban}`);

    // Phase A: Register pending Bank Wire top-up (Requires valid IBAN)
    console.log("   [Phase A] Registering Pending IBAN Bank top-up of $500.00...");
    const bankRegisterPayload = JSON.stringify({
      action: "topup",
      method: "bank",
      amount: "500",
      details: {
        iban: validIban
      },
      sandboxMode: true,
      exchangeId: "kraken"
    });

    const registerRes = await postRequest("/api/portfolio/gateway", bankRegisterPayload);
    if (registerRes.statusCode !== 200) {
      throw new Error(`Failed to register Bank Wire transaction: Server returned ${registerRes.statusCode}. Body: ${registerRes.body}`);
    }

    const regData = JSON.parse(registerRes.body);
    const redirectUrl = regData.redirectUrl;
    const match = redirectUrl.match(/[?&]tx=([^&]+)/);
    if (!match) {
      throw new Error("Could not parse transaction ID from Bank Wire redirect URL.");
    }
    const bankTxId = match[1];
    console.log(`   [Phase A] Pending IBAN transaction generated successfully. ID: ${bankTxId}`);

    // Phase B: Send secure webhook to reconcile
    console.log(`   [Phase B] Compiling signed IBAN webhook for transaction ${bankTxId}...`);
    const ibanWebhookPayload = JSON.stringify({
      transaction_id: bankTxId,
      eventId: `evt_iban_test_${Math.floor(100000 + Math.random() * 900000)}`
    });

    const ibanHeaders = {};
    if (process.env.IBAN_WEBHOOK_SECRET) {
      ibanHeaders["x-iban-signature"] = createIbanSignature(ibanWebhookPayload, process.env.IBAN_WEBHOOK_SECRET);
      console.log("   🔒 Computed x-iban-signature header using live secret.");
    } else {
      ibanHeaders["x-iban-signature"] = createIbanSignature(ibanWebhookPayload, IBAN_WEBHOOK_SECRET);
      console.log("   ⚠️  Using dev sandbox IBAN secret for signature verification.");
    }

    const webhookRes = await postRequest("/api/webhooks/iban", ibanWebhookPayload, ibanHeaders);
    console.log(`   [Phase B] Webhook Response Status: ${webhookRes.statusCode}`);
    console.log(`   [Phase B] Webhook Response Body: ${webhookRes.body}`);

    const webhookData = JSON.parse(webhookRes.body);
    if (webhookRes.statusCode === 200 && webhookData.settled) {
      console.log("🟢 DIRECT BANK TRANSFER (IBAN) RECONCILIATION SUCCESSFUL!\n");
    } else {
      console.log("🔴 DIRECT BANK TRANSFER (IBAN) RECONCILIATION FAILED!\n");
    }
  } catch (err) {
    console.error("❌ Error during Bank Transfer test:", err.message, "\n");
  }

  console.log("=======================================================");
  console.log("🎉 ALL GATEWAYS END-TO-END TESTS COMPLETED.");
  console.log("=======================================================\n");
}

runTests();
