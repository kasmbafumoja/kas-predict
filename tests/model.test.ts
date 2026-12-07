import {describe,it,expect} from "vitest";
import {marketProbabilities,scorelines} from "../lib/poisson";
import {resolveMarket} from "../lib/markets";
describe("Poisson",()=>{it("normalise 1X2",()=>{const p=marketProbabilities(1.4,1.1);expect(p["1"]+p.X+p["2"]).toBeCloseTo(1,6)});it("scorelines triées",()=>{const s=scorelines(1.5,1);expect(s[0].probability).toBeGreaterThanOrEqual(s[1].probability)})});
describe("markets",()=>{it("résout 1X2 et void",()=>{expect(resolveMarket("1x2","1",{home:2,away:1})).toBe("won");expect(resolveMarket("corners","over",{home:1,away:0})).toBe("void")})});
