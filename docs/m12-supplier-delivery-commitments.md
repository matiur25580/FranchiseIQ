# M12 — Supplier delivery commitment intelligence

## Outcome
Capture a supplier delivery deadline on each new purchase order and compare it with the recorded time at which the order is fully received. Provide a tenant-scoped supplier view of on-time completion and overdue open commitments.

## Data and lifecycle
- New purchase orders require an ISO-8601 expected delivery timestamp.
- The order records `fullyReceivedAt` only when every order line has been fully received.
- Partial receipts do not count as completed deliveries.
- Historical received orders without a recorded completion timestamp are identified separately and excluded from the on-time denominator.
- Draft, submitted and cancelled orders are excluded; only approved, partially received and fully received orders count as supplier commitments.

## API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/suppliers/delivery-performance` | Tenant-scoped supplier delivery commitment measures |

## Measures
- On-time completed: fully received committed orders whose completion timestamp is at or before the expected delivery timestamp.
- Late completed: fully received committed orders completed after the expected timestamp.
- Open commitments: committed orders not yet fully received or cancelled.
- Overdue open: open commitments whose expected timestamp is earlier than the server's current time.
- On-time rate: on-time completed divided by completed orders with recorded completion timestamps.

## Security and limitations
The endpoint derives organization scope from the authenticated session. Supplier and purchase-order queries are organization-scoped. No client-supplied organization identifier is accepted. Results are deterministic and based only on recorded purchase-order deadlines and final receipt timestamps. The feature does not provide carrier tracking, supplier quality scoring, certification, or automatic procurement decisions.
