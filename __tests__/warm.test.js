jest.mock("react-native", () => ({ Platform: { OS: "ios" } }));
import { AT_ONCE, uriOf, warmAll } from "../src/warm";

describe("pictures are ready before their screen opens", () => {
  it("loads each picture once, a few at a time, and goes on past a bad one", async () => {
    let now = 0, most = 0;
    const seen = [];
    const load = async (u) => {
      seen.push(u);
      most = Math.max(most, ++now);
      await new Promise((r) => setTimeout(r, 2));
      now--;
      if (u === "p3") throw new Error("lost");
      return u;
    };
    const list = Array.from({ length: 12 }, (_, i) => ({ uri: `p${i}` }));
    await warmAll([...list, ...list, null], load);
    expect(seen).toHaveLength(12);
    expect(most).toBeLessThanOrEqual(AT_ONCE);
    await warmAll(list, load);
    expect(seen.slice(12)).toEqual(["p3"]);
  });
  it("reads the address of any kind of source", () => {
    expect([uriOf("a"), uriOf({ uri: "b" }), uriOf({ default: "c" }), uriOf(7), uriOf(null)]).toEqual(["a", "b", "c", null, null]);
  });
});
