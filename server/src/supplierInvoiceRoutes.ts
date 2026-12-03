import { createHmac, timingSafeEqual } from "node:crypto";
import { Router, type Request, type Response, type NextFunction } from "express";
import mongoose, { Schema, Types } from "mongoose";
import { z } from "zod";
import { env } from "./config/env.js";
import { calculateInvoiceMatch, validTolerance } from "./supplierInvoiceMatching.js";
const User = mongoose.model<any>("FQUser"), Audit = mongoose.model<any>("FQAudit"), Supplier = mongoose.model<any>("FQSupplier"), PurchaseOrder = mongoose.model<any>("FQPurchaseOrder"), GoodsReceipt = mongoose.model<any>("FQGoodsReceipt");
const Rule: mongoose.Model<any> = (mongoose.models.FQInvoiceMatchingRule as mongoose.Model<any>) || mongoose.model<any>("FQInvoiceMatchingRule", new Schema({
 organizationId: { type: Schema.Types.ObjectId, required: true, immutable: true, index: true },
 version: { type: Number, required: true, immutable: true },
 amountToleranceMinor: { type: Number, required: true, min: 0, max: 10000000, immutable: true },
 quantityTolerance: { type: Number, required: true, min: 0, max: 1000, immutable: true },
 createdBy: { type: Schema.Types.ObjectId, required: true, immutable: true }
}, { timestamps: true, versionKey: false }).index({ organizationId: 1, version: 1 }, { unique: true }));
const Invoice: mongoose.Model<any> = (mongoose.models.FQSupplierInvoice as mongoose.Model<any>) || mongoose.model<any>("FQSupplierInvoice", new Schema({
 organizationId: { type: Schema.Types.ObjectId, required: true, immutable: true, index: true },
 supplierId: { type: Schema.Types.ObjectId, required: true, immutable: true },
 purchaseOrderId: { type: Schema.Types.ObjectId, required: true, immutable: true },
 receiptIds: { type: [{ type: Schema.Types.ObjectId, required: true }], required: true, immutable: true },
 supplierInvoiceNumber: { type: String, required: true, uppercase: true, trim: true, immutable: true },
 invoiceDate: { type: Date, required: true, immutable: true },
 currency: { type: String, required: true, uppercase: true, immutable: true },
 lines: { type: [{ itemId: { type: Schema.Types.ObjectId, required: true }, quantity: { type: Number, required: true }, unitCostMinor: { type: Number, required: true } }], required: true, immutable: true },
 taxMinor: { type: Number, required: true, min: 0, immutable: true },
 feeMinor: { type: Number, required: true, min: 0, immutable: true },
 invoiceSubtotalMinor: { type: Number, required: true, min: 0, immutable: true },
 matchingRuleVersion: { type: Number, required: true, immutable: true },
 matchStatus: { type: String, enum: ["matched", "variance_review", "blocked"], required: true },
 explanations: { type: [Schema.Types.Mixed], required: true, immutable: true },
 status: { type: String, enum: ["matched", "variance_review", "blocked", "approved_for_export", "rejected"], required: true },
 submittedBy: { type: Schema.Types.ObjectId, required: true, immutable: true },
 reviewedBy: Schema.Types.ObjectId, reviewedAt: Date, reviewRationale: { type: String, trim: true, maxlength: 1500 },
 events: { type: [{ eventType: { type: String, required: true }, actorId: { type: Schema.Types.ObjectId, required: true }, rationale: { type: String, maxlength: 1500 }, at: { type: Date, default: Date.now } }], default: [] }
}, { timestamps: true, optimisticConcurrency: true }).index({ organizationId: 1, supplierId: 1, supplierInvoiceNumber: 1 }, { unique: true }).index({ organizationId: 1, status: 1, createdAt: -1 }));
type Session = { userId: string; organizationId: string; role: string }; type Authed = Request & { session?: Session };
const router = Router(), fail = (res: Response, status: number, code: string, message: string) => res.status(status).json({ error: { code, message } });
const asyncRoute = (fn: (req: Authed, res: Response, next: NextFunction) => Promise<unknown>) => (req: Request, res: Response, next: NextFunction) => { void fn(req as Authed, res, next).catch(next); };
router.use(asyncRoute(async (req, res, next) => {
 const raw = req.header("authorization")?.replace(/^Bearer /, ""); if (!raw) return fail(res, 401, "UNAUTHENTICATED", "Sign in is required");
 const [payload, signature] = raw.split("."); if (!payload || !signature) return fail(res, 401, "INVALID_TOKEN", "Access token is invalid");
 const expected = createHmac("sha256", env.JWT_SECRET).update(payload).digest(), actual = Buffer.from(signature, "base64url");
 if (actual.length !== expected.length || !timingSafeEqual(expected, actual)) return fail(res, 401, "INVALID_TOKEN", "Access token is invalid");
 let claims: { sub: string; exp: number }; try { claims = JSON.parse(Buffer.from(payload, "base64url").toString()) as { sub: string; exp: number }; } catch { return fail(res, 401, "INVALID_TOKEN", "Access token is invalid"); }
 if (!claims.sub || claims.exp < Date.now()) return fail(res, 401, "TOKEN_EXPIRED", "Access token has expired");
 const user = await User.findOne({ _id: claims.sub, active: true }).select("organizationId role"); if (!user) return fail(res, 401, "SESSION_REVOKED", "Account is inactive or unavailable");
 req.session = { userId: String(user._id), organizationId: String(user.organizationId), role: user.role }; next();
}));
const canConfigure = (role: string) => ["owner", "admin"].includes(role);
const financeRoles = ["owner", "admin", "finance_manager"];
const lineSchema = z.object({ itemId: z.string().regex(/^[a-f\d]{24}$/i), quantity: z.number().int().min(1).max(1000000), unitCostMinor: z.number().int().min(0).max(10000000) });
router.get("/supplier-invoices/rules", asyncRoute(async (req, res) => {
 const rule = await Rule.findOne({ organizationId: req.session!.organizationId }).sort({ version: -1 }).lean();
 res.json({ data: rule ?? { version: 1, amountToleranceMinor: 0, quantityTolerance: 0, defaults: true } });
}));
router.put("/supplier-invoices/rules", asyncRoute(async (req, res) => {
 if (!canConfigure(req.session!.role)) return fail(res, 403, "FORBIDDEN", "Only organization owners or admins can configure matching tolerances");
 const parsed = z.object({ amountToleranceMinor: z.number().int().min(0).max(10000000), quantityTolerance: z.number().int().min(0).max(1000) }).safeParse(req.body);
 if (!parsed.success || !validTolerance(parsed.data.amountToleranceMinor, parsed.data.quantityTolerance)) return fail(res, 400, "VALIDATION_ERROR", "Matching tolerances are invalid");
 const org = req.session!.organizationId;
 const latest = await Rule.findOne({ organizationId: org }).sort({ version: -1 }).lean().exec() as { version?: number } | null;
 const version = (latest?.version ?? 0) + 1;
 const rule = await Rule.create({ organizationId: org, version, ...parsed.data, createdBy: req.session!.userId });
 await Audit.create({ organizationId: org, actorId: req.session!.userId, action: "supplier_invoice.matching_rules_versioned", resourceType: "supplier_invoice_matching_rule", resourceId: rule._id, details: { version, ...parsed.data } });
 res.status(201).json({ data: rule });
}));
router.get("/supplier-invoices", asyncRoute(async (req, res) => {
 const page = Math.max(1, Math.min(10000, Number(req.query.page) || 1)), pageSize = Math.max(1, Math.min(100, Number(req.query.pageSize) || 25));
 const filter: Record<string, unknown> = { organizationId: req.session!.organizationId };
 if (typeof req.query.status === "string" && ["matched", "variance_review", "blocked", "approved_for_export", "rejected"].includes(req.query.status)) filter.status = req.query.status;
 const [data, total] = await Promise.all([Invoice.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * pageSize).limit(pageSize).populate("supplierId", "supplierCode name").populate("purchaseOrderId", "orderCode currency status").lean(), Invoice.countDocuments(filter)]);
 res.json({ data, pagination: { page, pageSize, total, pages: Math.ceil(total / pageSize) } });
}));
router.get("/supplier-invoices/receipts", asyncRoute(async (req, res) => {
 const purchaseOrderId = typeof req.query.purchaseOrderId === "string" ? req.query.purchaseOrderId : "";
 if (!Types.ObjectId.isValid(purchaseOrderId)) return fail(res, 400, "INVALID_PURCHASE_ORDER_ID", "A valid purchase order id is required");
 const order = await PurchaseOrder.findOne({ _id: purchaseOrderId, organizationId: req.session!.organizationId }).select("_id");
 if (!order) return fail(res, 404, "PURCHASE_ORDER_NOT_FOUND", "Purchase order not found");
 const data = await GoodsReceipt.find({ organizationId: req.session!.organizationId, purchaseOrderId: order._id }).sort({ receivedAt: -1 }).limit(100).lean();
 res.json({ data });
}));
router.post("/supplier-invoices", asyncRoute(async (req, res) => {
 const parsed = z.object({ supplierId: z.string().regex(/^[a-f\d]{24}$/i), purchaseOrderId: z.string().regex(/^[a-f\d]{24}$/i), receiptIds: z.array(z.string().regex(/^[a-f\d]{24}$/i)).min(1).max(50), supplierInvoiceNumber: z.string().trim().min(2).max(64).regex(/^[A-Za-z0-9_./-]+$/), invoiceDate: z.string().datetime(), currency: z.string().trim().length(3).regex(/^[A-Za-z]{3}$/), lines: z.array(lineSchema).min(1).max(100), taxMinor: z.number().int().min(0).max(100000000000).default(0), feeMinor: z.number().int().min(0).max(100000000000).default(0) }).safeParse(req.body);
 if (!parsed.success) return fail(res, 400, "VALIDATION_ERROR", "Invoice fields and line items are invalid");
 const org = req.session!.organizationId, data = parsed.data;
 if (new Set(data.lines.map((line) => line.itemId)).size !== data.lines.length) return fail(res, 400, "DUPLICATE_INVOICE_LINES", "Each purchase order item must appear once on an invoice");
 const [supplier, order, receipts, rule] = await Promise.all([
  Supplier.findOne({ _id: data.supplierId, organizationId: org, status: "active" }),
  PurchaseOrder.findOne({ _id: data.purchaseOrderId, organizationId: org, status: { $in: ["approved", "partially_received", "received"] } }),
  GoodsReceipt.find({ _id: { $in: data.receiptIds }, organizationId: org }),
  Rule.findOne({ organizationId: org }).sort({ version: -1 })
 ]);
 if (!supplier || !order) return fail(res, 404, "SOURCE_RECORD_NOT_FOUND", "An active supplier and approved purchase order in this organization are required");
 if (String(order.supplierId) !== data.supplierId) return fail(res, 409, "SUPPLIER_MISMATCH", "The supplier does not match the purchase order");
 if (order.currency !== data.currency.toUpperCase()) return fail(res, 409, "CURRENCY_MISMATCH", "Invoice and purchase order currencies must match; currencies are never aggregated");
 if (receipts.length !== data.receiptIds.length || receipts.some((receipt: any) => String(receipt.purchaseOrderId) !== String(order._id) || String(receipt.locationId) !== String(order.locationId))) return fail(res, 409, "RECEIPT_MISMATCH", "Every receipt must belong to the selected purchase order and location");
 const received = new Map<string, number>();
 for (const receipt of receipts as any[]) for (const line of receipt.lines) received.set(String(line.itemId), (received.get(String(line.itemId)) ?? 0) + line.quantity);
 const activeRule: { version: number; amountToleranceMinor: number; quantityTolerance: number } = rule ? { version: (rule as any).version, amountToleranceMinor: (rule as any).amountToleranceMinor, quantityTolerance: (rule as any).quantityTolerance } : { version: 1, amountToleranceMinor: 0, quantityTolerance: 0 };
 const invoiceLines = data.lines.map((line) => ({ ...line, itemId: line.itemId }));
 const orderLines = order.lines.map((line: any) => ({ itemId: String(line.itemId), quantity: line.quantity, unitCostMinor: line.unitCostMinor, receivedQuantity: received.get(String(line.itemId)) ?? 0 }));
 const match = calculateInvoiceMatch(invoiceLines, orderLines, received, activeRule);
 if (match.status === "blocked") return fail(res, 409, "INVOICE_BLOCKED", "Invoice includes an item or quantity unsupported by the purchase order and selected goods receipts");
 const item = await Invoice.create({ organizationId: org, supplierId: supplier._id, purchaseOrderId: order._id, receiptIds: receipts.map((receipt: any) => receipt._id), supplierInvoiceNumber: data.supplierInvoiceNumber.toUpperCase(), invoiceDate: new Date(data.invoiceDate), currency: data.currency.toUpperCase(), lines: data.lines, taxMinor: data.taxMinor, feeMinor: data.feeMinor, invoiceSubtotalMinor: match.invoiceSubtotalMinor, matchingRuleVersion: activeRule.version, matchStatus: match.status, explanations: match.explanations, status: match.status, submittedBy: req.session!.userId, events: [{ eventType: "submitted", actorId: req.session!.userId, rationale: "Invoice reconciled against approved order and recorded receipts" }] });
 await Audit.create({ organizationId: org, actorId: req.session!.userId, action: "supplier_invoice.submitted", resourceType: "supplier_invoice", resourceId: item._id, details: { status: item.status, matchingRuleVersion: item.matchingRuleVersion, currency: item.currency } });
 res.status(201).json({ data: item });
}));
router.patch("/supplier-invoices/:id/decision", asyncRoute(async (req, res) => {
 if (!financeRoles.includes(req.session!.role)) return fail(res, 403, "FINANCE_REVIEW_REQUIRED", "A finance manager or organization owner/admin must review this invoice");
 if (!Types.ObjectId.isValid(String(req.params.id))) return fail(res, 400, "INVALID_ID", "Invoice id is invalid");
 const parsed = z.object({ decision: z.enum(["approved_for_export", "rejected"]), rationale: z.string().trim().min(10).max(1500) }).safeParse(req.body);
 if (!parsed.success) return fail(res, 400, "VALIDATION_ERROR", "A supported decision and rationale are required");
 const org = req.session!.organizationId, invoice = await Invoice.findOne({ _id: req.params.id, organizationId: org });
 if (!invoice) return fail(res, 404, "INVOICE_NOT_FOUND", "Supplier invoice not found");
 if (invoice.status === "blocked") return fail(res, 409, "INVOICE_BLOCKED", "Blocked invoices cannot be approved for export");
 if (invoice.submittedBy.toString() === req.session!.userId) return fail(res, 403, "SEGREGATION_OF_DUTIES", "The submitter cannot review their own invoice");
 if (!["matched", "variance_review"].includes(invoice.status)) return fail(res, 409, "INVALID_INVOICE_STATE", "Only matched or variance-review invoices can receive a decision");
 if (invoice.status === "variance_review" && parsed.data.rationale.trim().length < 20) return fail(res, 400, "VARIANCE_RATIONALE_REQUIRED", "Material variances require a rationale of at least 20 characters");
 const updated = await Invoice.findOneAndUpdate({ _id: invoice._id, organizationId: org, status: invoice.status, submittedBy: { $ne: req.session!.userId }, __v: invoice.__v }, { $set: { status: parsed.data.decision, reviewedBy: req.session!.userId, reviewedAt: new Date(), reviewRationale: parsed.data.rationale }, $push: { events: { eventType: parsed.data.decision, actorId: req.session!.userId, rationale: parsed.data.rationale, at: new Date() } }, $inc: { __v: 1 } }, { new: true, runValidators: true });
 if (!updated) return fail(res, 409, "DECISION_CONFLICT", "The invoice changed concurrently; refresh before retrying");
 await Audit.create({ organizationId: org, actorId: req.session!.userId, action: "supplier_invoice.reviewed", resourceType: "supplier_invoice", resourceId: invoice._id, details: { decision: parsed.data.decision, currency: invoice.currency } });
 res.json({ data: updated });
}));
export const supplierInvoiceRouter = router;
