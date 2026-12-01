import {describe,expect,it} from "vitest";
import {canTransitionLocationStatus,locationStatusTransitions} from "./routes/franchise.js";
describe("FranchiseIQ M2 location lifecycle",()=>{
 it("allows controlled forward onboarding and operational transitions",()=>{expect(canTransitionLocationStatus("draft","onboarding")).toBe(true);expect(canTransitionLocationStatus("onboarding","active")).toBe(true);expect(canTransitionLocationStatus("active","suspended")).toBe(true);expect(canTransitionLocationStatus("suspended","active")).toBe(true);});
 it("rejects skipped or terminal-state transitions",()=>{expect(canTransitionLocationStatus("draft","active")).toBe(false);expect(canTransitionLocationStatus("onboarding","suspended")).toBe(false);expect(canTransitionLocationStatus("closed","active")).toBe(false);expect(locationStatusTransitions.closed).toHaveLength(0);});
 it("does not permit arbitrary status strings",()=>expect(canTransitionLocationStatus("active","deleted")).toBe(false));
});
