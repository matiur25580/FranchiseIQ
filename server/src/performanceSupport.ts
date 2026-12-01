export type PerformanceInput={grossSalesMinor:number;netSalesMinor:number;transactions:number;laborCostMinor:number;wasteCostMinor:number;customerSatisfactionBps:number};
const safe=(n:number)=>Number.isSafeInteger(n)&&n>=0;
export function calculateLocationPerformance(x:PerformanceInput){
 for(const n of Object.values(x))if(!safe(n))throw new Error("Performance values must be non-negative safe integers");
 if(x.netSalesMinor>x.grossSalesMinor)throw new Error("Net sales cannot exceed gross sales");
 if(x.laborCostMinor>x.netSalesMinor)throw new Error("Labor cost cannot exceed net sales");
 if(x.wasteCostMinor>x.netSalesMinor)throw new Error("Waste cost cannot exceed net sales");
 if(x.customerSatisfactionBps>10000)throw new Error("Customer satisfaction must be between 0 and 10000 basis points");
 const marginBps=x.grossSalesMinor===0?0:Math.round((x.netSalesMinor/x.grossSalesMinor)*10000);
 const laborRatioBps=x.netSalesMinor===0?0:Math.round((x.laborCostMinor/x.netSalesMinor)*10000);
 const wasteRatioBps=x.netSalesMinor===0?0:Math.round((x.wasteCostMinor/x.netSalesMinor)*10000);
 const salesPerTransactionMinor=x.transactions===0?0:Math.round(x.grossSalesMinor/x.transactions);
 const marginScore=Math.min(100,Math.round(marginBps/6000*100));
 const laborScore=Math.max(0,Math.min(100,Math.round((1-laborRatioBps/5000)*100)));
 const wasteScore=Math.max(0,Math.min(100,Math.round((1-wasteRatioBps/1000)*100)));
 const satisfactionScore=Math.round(x.customerSatisfactionBps/100);
 const score=Math.round((marginScore+laborScore+wasteScore+satisfactionScore)/4);
 return {score,marginBps,laborRatioBps,wasteRatioBps,salesPerTransactionMinor,components:{marginScore,laborScore,wasteScore,satisfactionScore},modelVersion:"franchise-location-score-v1"};
}
export function supportSlaHours(priority:"critical"|"high"|"normal"|"low"){return ({critical:4,high:24,normal:72,low:120} as const)[priority];}
export const supportTransitions:Record<string,string[]>={open:["assigned","in_progress","closed"],assigned:["in_progress","waiting_on_franchisee","resolved"],in_progress:["waiting_on_franchisee","resolved"],waiting_on_franchisee:["in_progress","resolved"],resolved:["closed","in_progress"],closed:[]};
export const canTransitionSupport=(from:string,to:string)=>supportTransitions[from]?.includes(to)??false;
