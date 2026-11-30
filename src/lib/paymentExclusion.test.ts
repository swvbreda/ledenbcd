import { describe, it, expect } from "vitest";
import { paymentExclusionPatch } from "./paymentExclusion";
describe("payment exclusion", () => {
 it("leaves ordinary saves and existing exclusions untouched", () => expect(paymentExclusionPatch("invoice-id")).toEqual({}));
 it("preserves evidence note and excludes without changing amount or category", () => expect(paymentExclusionPatch("bankbook:123:5010", "Already on invoice", "Original")).toEqual({excluded:true,note:"Original\nNiet dubbel meetellen: Already on invoice"}));
 it("requires a bank identity and reason", () => {expect(()=>paymentExclusionPatch("invoice-id","duplicate")).toThrow();expect(()=>paymentExclusionPatch("bankbook:123:5010"," ")).toThrow();});
 it("does not duplicate its explanation on repeat", () => {const p=paymentExclusionPatch("bankbook:123:5010","duplicate");expect(paymentExclusionPatch("bankbook:123:5010","duplicate",p.note)).toEqual(p);});
});
