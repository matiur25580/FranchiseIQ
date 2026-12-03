export type SupplierDeliveryOrder={status:"draft"|"submitted"|"approved"|"partially_received"|"received"|"cancelled";expectedDeliveryAt?:Date|string|null;fullyReceivedAt?:Date|string|null};
export function summarizeSupplierDelivery(orders:SupplierDeliveryOrder[],now:Date=new Date()){
 const committed=orders.filter(order=>order.expectedDeliveryAt!=null&&order.status!=="draft"&&order.status!=="cancelled");
 const completed=committed.filter(order=>order.status==="received"&&order.fullyReceivedAt!=null);
 const open=committed.filter(order=>order.status!=="received"&&order.status!=="cancelled");
 const overdueOpen=open.filter(order=>new Date(order.expectedDeliveryAt as Date|string).getTime()<now.getTime());
 const onTime=completed.filter(order=>new Date(order.fullyReceivedAt as Date|string).getTime()<=new Date(order.expectedDeliveryAt as Date|string).getTime());
 const late=completed.length-onTime.length;
 return {committedOrders:committed.length,completedOrders:completed.length,openOrders:open.length,overdueOpenOrders:overdueOpen.length,onTimeCompletedOrders:onTime.length,lateCompletedOrders:late,onTimeRate:completed.length?Math.round(onTime.length/completed.length*10000)/100:0,unverifiedCompletedOrders:committed.filter(order=>order.status==="received"&&order.fullyReceivedAt==null).length};
}
