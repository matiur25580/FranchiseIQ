import {describe,it,expect} from "vitest";
import {summarizeSupplierDelivery} from "./supplierDelivery.js";
const now=new Date("2026-12-03T12:00:00.000Z");
describe("M12 supplier delivery commitment intelligence",()=>{
 it("calculates on-time and late completion from recorded timestamps only",()=>{
  expect(summarizeSupplierDelivery([
   {status:"received",expectedDeliveryAt:"2026-12-01T12:00:00.000Z",fullyReceivedAt:"2026-12-01T10:00:00.000Z"},
   {status:"received",expectedDeliveryAt:"2026-12-01T12:00:00.000Z",fullyReceivedAt:"2026-12-02T12:00:00.000Z"}
  ],now)).toMatchObject({committedOrders:2,completedOrders:2,onTimeCompletedOrders:1,lateCompletedOrders:1,onTimeRate:50});
 });
 it("identifies overdue open commitments but excludes draft and cancelled orders",()=>{
  expect(summarizeSupplierDelivery([
   {status:"approved",expectedDeliveryAt:"2026-12-02T12:00:00.000Z"},
   {status:"partially_received",expectedDeliveryAt:"2026-12-04T12:00:00.000Z"},
   {status:"draft",expectedDeliveryAt:"2026-12-01T12:00:00.000Z"},
   {status:"cancelled",expectedDeliveryAt:"2026-12-01T12:00:00.000Z"}
  ],now)).toMatchObject({committedOrders:4,openOrders:2,overdueOpenOrders:1});
 });
 it("does not infer completion timing for legacy received orders without a timestamp",()=>{
  expect(summarizeSupplierDelivery([{status:"received",expectedDeliveryAt:"2026-12-01T12:00:00.000Z"}],now)).toMatchObject({committedOrders:1,completedOrders:0,unverifiedCompletedOrders:1,onTimeRate:0});
 });
 it("returns zero rates when no completed committed orders exist",()=>{
  expect(summarizeSupplierDelivery([{status:"approved",expectedDeliveryAt:"2026-12-10T12:00:00.000Z"}],now).onTimeRate).toBe(0);
 });
});
