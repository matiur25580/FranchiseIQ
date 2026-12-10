export type PurchaseOrderStatus="draft"|"submitted"|"approved"|"partially_received"|"received"|"cancelled";
const transitions:Record<PurchaseOrderStatus,PurchaseOrderStatus[]>={draft:["submitted","cancelled"],submitted:["approved","cancelled"],approved:["partially_received","received","cancelled"],partially_received:["received","cancelled"],received:[],cancelled:[]};
export const canTransitionPurchaseOrder=(from:PurchaseOrderStatus,to:PurchaseOrderStatus)=>transitions[from]?.includes(to)??false;
export function validateOrderLines(lines:Array<{quantity:number;unitCostMinor:number}>){if(!lines.length||lines.length>100)throw new Error("A purchase order requires 1 to 100 lines");for(const line of lines){if(!Number.isSafeInteger(line.quantity)||line.quantity<1||line.quantity>1000000)throw new Error("Line quantity must be a positive safe integer");if(!Number.isSafeInteger(line.unitCostMinor)||line.unitCostMinor<0)throw new Error("Unit cost must be a non-negative safe integer");}const total=lines.reduce((sum,line)=>sum+line.quantity*line.unitCostMinor,0);if(!Number.isSafeInteger(total))throw new Error("Order total exceeds supported range");return total;}
export function calculateReplenishment(onHand:number,reorderLevel:number,openOrderQuantity:number=0){for(const n of [onHand,reorderLevel,openOrderQuantity])if(!Number.isSafeInteger(n)||n<0)throw new Error("Stock values must be non-negative safe integers");return {onHand,reorderLevel,openOrderQuantity,availableAfterOpenOrders:onHand+openOrderQuantity,recommendedOrderQuantity:Math.max(0,reorderLevel-onHand-openOrderQuantity),belowReorderLevel:onHand+openOrderQuantity<reorderLevel};}
export type ReceiptLine={itemId:string;quantity:number};
export type PurchaseOrderReceiptLine={itemId:string;quantity:number;receivedQuantity:number};
export function planGoodsReceipt(orderLines:PurchaseOrderReceiptLine[],receiptLines:ReceiptLine[]){
 if(!receiptLines.length||receiptLines.length>100)throw new Error("A receipt requires 1 to 100 lines");
 if(new Set(receiptLines.map(line=>line.itemId)).size!==receiptLines.length)throw new Error("Each item must appear once per receipt");
 const next=orderLines.map(line=>({...line}));
 for(const receiptLine of receiptLines){
  if(!Number.isSafeInteger(receiptLine.quantity)||receiptLine.quantity<1||receiptLine.quantity>1000000)throw new Error("Receipt quantity must be a positive safe integer");
  const ordered=next.find(line=>String(line.itemId)===receiptLine.itemId);
  if(!ordered||receiptLine.quantity>ordered.quantity-ordered.receivedQuantity)throw new Error("Receipt quantity exceeds the remaining ordered quantity");
  ordered.receivedQuantity+=receiptLine.quantity;
 }
 return {lines:next,fullyReceived:next.every(line=>line.receivedQuantity===line.quantity),status:next.every(line=>line.receivedQuantity===line.quantity)?"received" as const:"partially_received" as const};
}
