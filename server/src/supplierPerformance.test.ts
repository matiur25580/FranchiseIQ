import {describe,it,expect} from "vitest";
import {summarizeSupplierPerformance} from "./supplierPerformance.js";
describe("M11 supplier performance intelligence",()=>{
 it("excludes draft and cancelled orders and calculates quantity fulfillment",()=>{
  expect(summarizeSupplierPerformance([
   {status:"received",lines:[{quantity:10,receivedQuantity:10}]},
   {status:"partially_received",lines:[{quantity:10,receivedQuantity:5}]},
   {status:"draft",lines:[{quantity:100,receivedQuantity:0}]},
   {status:"cancelled",lines:[{quantity:20,receivedQuantity:0}]}
  ])).toEqual({eligibleOrders:2,completedOrders:1,openOrders:1,orderedUnits:20,receivedUnits:15,fulfillmentRate:75,completionRate:50});
 });
 it("returns zero rates for no eligible orders",()=>expect(summarizeSupplierPerformance([{status:"draft",lines:[]}])).toMatchObject({fulfillmentRate:0,completionRate:0}));
 it("rejects received quantities above ordered quantities",()=>expect(()=>summarizeSupplierPerformance([{status:"received",lines:[{quantity:2,receivedQuantity:3}]}])).toThrow());
});
