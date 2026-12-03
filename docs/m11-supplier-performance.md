# M11 — Supplier performance intelligence

## Outcome
Provide a tenant-scoped, explainable operational view of supplier fulfillment based on recorded purchase-order quantities and goods receipts.

## API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/suppliers/performance` | Supplier directory joined to eligible order fulfillment measures |

## Measures
- Eligible orders exclude draft and cancelled orders.
- Ordered and received units are summed from purchase-order lines.
- Fulfillment rate is received units divided by ordered units.
- Completion rate is fully received eligible orders divided by eligible orders.
- Open orders are eligible orders not yet fully received.
- Suppliers with no eligible orders return zero rates.

## Security and boundaries
The endpoint derives organization scope from the authenticated session and joins only suppliers and orders belonging to that organization. It is read-only and returns bounded supplier rows. Invalid quantity relationships fail closed in the deterministic calculation helper.

These are quantity-based operational indicators only. The platform does not infer on-time delivery, product quality, supplier certification, contract compliance, pricing fairness or supplier risk. No automatic supplier suspension or purchasing decision is performed.
