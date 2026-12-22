# Anvéra checkout operations

Catalogue checkout opens Razorpay immediately. The store keeps a pending checkout for retries and confirms the order only after verifying payment. The receipt is in Track order and My account. The store does not send an email or SMS receipt.

## Before accepting money

1. Obtain Razorpay approval for the nail shop and the checkout domain `www.theanvera.in`. The storefront at `theanvera.in` authenticates the customer, saves the order and posts a signed two-minute ticket to `https://www.theanvera.in/razorpay`. This is the only page exempt from the www redirect. It verifies the amount against the database and returns to the signed-in tracking page after checkout. Keep both domains attached to the same Vercel project.
2. Check that the orders migration at the end of `db/schema.sql` has been applied to the target database. Back up the database before schema changes.
3. Select automatic capture in Razorpay. Authorised payments remain pending until captured. Configure the merchant's live webhook at `https://theanvera.in/api/payments/webhook` for `payment.captured`, `order.paid` and `refund.processed` with a separate random secret. Check webhook delivery after deployment. A configured endpoint rejects unsigned requests with 401. Missing credentials return 503 for payment events.
4. Set the following **server-side** Vercel Production variables together and redeploy. Use sensitive variables for secrets. Never put secrets in source, browser code, screenshots, logs or chat.

| Variable | Value |
| --- | --- |
| RAZORPAY_MODE | `live` |
| RAZORPAY_APPROVED_HOST | `www.theanvera.in` only after approval |
| RAZORPAY_KEY_ID | Live key ID from the approved merchant |
| RAZORPAY_KEY_SECRET | Matching live API secret |
| RAZORPAY_WEBHOOK_SECRET | Same separate secret as the live webhook |
| RAZORPAY_SHIPPING_INR | Set to `0` for standard delivery included in catalogue prices. An empty value defaults to zero. An invalid fee disables checkout. |

5. Check that the approved domain opens the correct merchant checkout, includes shipping and shows the exact total. Verify an authorised live purchase against Razorpay payment records, the shop receipt, webhook deliveries and eventual settlement before relying on live payments. Never use a test key to fulfil orders.

## Handling orders

- If payment is interrupted, resume the original checkout from Track order. Matching unpaid checkouts can be reused for 24 hours. The shop keeps the bag until it observes a verified payment. Custom design quotes are handled separately.
- If a customer reports a debit, use Check payment status on their original order before requesting another payment. Compare the amount, order ID and payment reference with Razorpay. Only a verified capture confirms an online order. Review delayed payments on cancelled orders manually.
- Initiate approved refunds in Razorpay. The shop records the gateway's reported refund amount. Confirm processing in the dashboard before updating the request or promising a credit. No staff form initiates money movement.
- If the gateway goes offline, do not dispatch unpaid orders. If live mode is disabled, catalogue checkout and payment synchronisation pause. Reconcile outstanding transactions when service resumes.

## Local test

Use an isolated database with the schema applied and a development-only environment file kept outside the repository. Supply test credentials, `RAZORPAY_MODE=test`, a test webhook secret and optionally a shipping amount. The test key may be restricted to the development connection's public IP. Never reuse live secrets. Production rejects test mode.

Run `node --test tests/payments.cjs` and `npm run build`. For a browser check, use a test account and Razorpay's demo bank. Exit and resume, simulate a decline, retry and confirm that only one order becomes paid. Check that an unsigned webhook fails and repeated signed deliveries leave the history unchanged.

See [Razorpay Standard Checkout](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/) and [webhook validation](https://razorpay.com/docs/webhooks/validate-test/).
