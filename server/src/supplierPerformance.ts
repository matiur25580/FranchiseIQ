export type SupplierOrderLine={quantity:number;receivedQuantity:number};
export type SupplierOrder={status:"draft"|"submitted"|"approved"|"partially_received"|"received"|"cancelled";lines:SupplierOrderLine[]};
export function summarizeSupplierPerformance(orders:SupplierOrder[]){
 const rows=orders.filter(o=>o.status!=="draft"&&o.status!=="cancelled");
 let ordered=0,received=0,completed=0,open=0;
 for(const order of rows){let orderQty=0,receivedQty=0;for(const line of order.lines){if(!Number.isSafeInteger(line.quantity)||line.quantity<0||!Number.isSafeInteger(line.receivedQuantity)||line.receivedQuantity<0||line.receivedQuantity>line.quantity)throw new Error("Supplier order quantities are invalid");orderQty+=line.quantity;receivedQty+=line.receivedQuantity;}ordered+=orderQty;received+=receivedQty;if(order.status==="received")completed++;else open++;}
 return {eligibleOrders:rows.length,completedOrders:completed,openOrders:open,orderedUnits:ordered,receivedUnits:received,fulfillmentRate:ordered?Math.round(received/ordered*10000)/100:0,completionRate:rows.length?Math.round(completed/rows.length*10000)/100:0};
}
