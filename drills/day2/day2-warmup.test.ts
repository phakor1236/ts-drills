import { describe, expect, it } from "vitest";
import {
  labelOf,
  lastOrDefault,
  tallyBySide,
  winnerLabel,
  type SettledRound,
  type Side,
} from "./warmup";

const A = "0x1234567890abcdef1234567890abcdef12345678";

describe("1. labelOf", () => {
  it("null → (none)", () => {
    expect(labelOf(null)).toBe("(none)");
  });
  it("number → #id", () => {
    expect(labelOf(7)).toBe("#7");
    expect(labelOf(0)).toBe("#0");
  });
  it("string → 前6字+…", () => {
    expect(labelOf(A)).toBe("0x1234…");
  });
});

describe("2. winnerLabel", () => {
  const base: SettledRound = { id: 1, side: "up", stake: 0.05 };
  it("有 winner 回原字串", () => {
    expect(winnerLabel({ ...base, winner: A })).toBe(A);
  });
  it("沒 winner 回 pending", () => {
    expect(winnerLabel(base)).toBe("pending");
  });
});

describe("3. tallyBySide", () => {
  it("兩邊都有", () => {
    expect(
      tallyBySide([{ side: "up" }, { side: "down" }, { side: "up" }]),
    ).toEqual({ up: 2, down: 1 });
  });
  it("沒出現的邊也要是 0", () => {
    expect(tallyBySide([{ side: "down" } as { side: Side }])).toEqual({
      up: 0,
      down: 1,
    });
  });
  it("空陣列 → 兩邊都 0", () => {
    expect(tallyBySide([])).toEqual({ up: 0, down: 0 });
  });
});

describe("4. lastOrDefault", () => {
  it("有元素回最後一個", () => {
    expect(lastOrDefault([1, 2, 3], 0)).toBe(3);
  });
  it("空陣列回 fallback", () => {
    expect(lastOrDefault<string>([], "n/a")).toBe("n/a");
  });
  it("泛型:物件陣列也行", () => {
    const rounds = [{ id: 1 }, { id: 2 }];
    expect(lastOrDefault(rounds, { id: -1 })).toEqual({ id: 2 });
  });
});
