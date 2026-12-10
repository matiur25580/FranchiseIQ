import {describe,it,expect} from "vitest";
import {calculateReplenishment,canTransitionPurchaseOrder,planGoodsReceipt,validateOrderLines} from "./procurement.js";
describe("FranchiseIQ M7/M8 procurement rules",()=>{
 it("validates allowed purchase order lifecycle transitions",()=>{expect(canTransitionPurchaseOrder("draft","submitted")).toBe(true);expect(canTransitionPurchaseOrder("approved","partially_received")).toBe(true);expect(canTransitionPurchaseOrder("received","approved")).toBe(false);});
 it("calculates safe order totals in minor currency units",()=>{expect(validateOrderLines([{quantity:3,unitCostMinor:125},{quantity:2,unitCostMinor:200}])).toBe(775);expect(()=>validateOrderLines([{quantity:0,unitCostMinor:1}])).toThrow();expect(()=>validateOrderLines([{quantity:1,unitCostMinor:Number.MAX_SAFE_INTEGER},{quantity:2,unitCostMinor:1}])).toThrow();});
 it("accounts for outstanding purchase orders before suggesting replenishment",()=>{expect(calculateReplenishment(4,10,3)).toEqual({onHand:4,reorderLevel:10,openOrderQuantity:3,availableAfterOpenOrders:7,recommendedOrderQuantity:3,belowReorderLevel:true});expect(calculateReplenishment(8,10,2).belowReorderLevel).toBe(false);});
 it("plans partial and complete receipts without mutating the source order",()=>{
  const original=[{itemId:"item-a",quantity:10,receivedQuantity:2},{itemId:"item-b",quantity:4,receivedQuantity:0}];
  const partial=planGoodsReceipt(original,[{itemId:"item-a",quantity:3}]);
  expect(partial).toMatchObject({fullyReceived:false,status:"partially_received",lines:[{itemId:"item-a",receivedQuantity:5}]});
  const complete=planGoodsReceipt(partial.lines,[{itemId:"item-a",quantity:5},{itemId:"item-b",quantity:4}]);
  expect(complete).toMatchObject({fullyReceived:true,status:"received"});
  expect(original[0].receivedQuantity).toBe(2);
 });
 it("rejects over-receipts, unknown items, duplicate items and unsafe quantities",()=>{
  const order=[{itemId:"item-a",quantity:5,receivedQuantity:3}];
  expect(()=>planGoodsReceipt(order,[{itemId:"item-a",quantity:3}])).toThrow(/remaining/);
  expect(()=>planGoodsReceipt(order,[{itemId:"missing",quantity:1}])).toThrow(/remaining/);
  expect(()=>planGoodsReceipt(order,[{itemId:"item-a",quantity:1},{itemId:"item-a",quantity:1}])).toThrow(/once/);
  expect(()=>planGoodsReceipt(order,[{itemId:"item-a",quantity:0}])).toThrow(/positive/);
 });
});
