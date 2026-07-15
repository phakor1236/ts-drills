import { describe, expect, it } from "vitest";
import {
  describeEvent,
  findById,
  nextPhase,
  phaseLabels,
  playerCard,
  sortDuels,
  winnerShort,
  type Duel,
} from "./exercises";

const A = "0x1234567890abcdef1234567890abcdef12345678";

describe("1. playerCard", () => {
  it("有 nickname 用 nickname", () => {
    expect(playerCard({ addr: A, nickname: "neo", wins: 3 })).toBe(
      "neo · 3 wins",
    );
  });
  it("沒 nickname 用縮寫地址", () => {
    expect(playerCard({ addr: A, wins: 0 })).toBe("0x1234…5678 · 0 wins");
  });
});

describe("2. nextPhase", () => {
  it("open → live → settled → settled", () => {
    expect(nextPhase("open")).toBe("live");
    expect(nextPhase("live")).toBe("settled");
    expect(nextPhase("settled")).toBe("settled");
  });
});

describe("4. phaseLabels", () => {
  it("三個 phase 都要有標籤", () => {
    expect(phaseLabels.open).toBe("開放中");
    expect(phaseLabels.live).toBe("對決中");
    expect(phaseLabels.settled).toBe("已結算");
  });
});

describe("5. describeEvent", () => {
  it("created 事件", () => {
    expect(describeEvent({ kind: "created", id: 5, stake: 0.05 })).toBe(
      "#5 created · 0.05 ETH",
    );
  });
  it("settled 事件(winner 縮寫)", () => {
    expect(describeEvent({ kind: "settled", id: 5, winner: A })).toBe(
      "#5 won by 0x1234…5678",
    );
  });
});

describe("6. winnerShort", () => {
  it("有 winner → 縮寫", () => {
    expect(winnerShort({ id: 1, winner: A })).toBe("0x1234…5678");
  });
  it("沒 winner → TBD", () => {
    expect(winnerShort({ id: 2 })).toBe("TBD");
  });
});

const duels: Duel[] = [
  { id: 1, stake: 0.2, phase: "open" },
  { id: 2, stake: 0.05, phase: "live" },
  { id: 3, stake: 1.0, phase: "settled" },
];

describe("7. sortDuels", () => {
  it("照 selector 由小到大排", () => {
    expect(sortDuels(duels, (d: Duel) => d.stake).map((d) => d.id)).toEqual([
      2, 1, 3,
    ]);
  });
  it("不可以改動原陣列", () => {
    sortDuels(duels, (d: Duel) => d.stake);
    expect(duels.map((d) => d.id)).toEqual([1, 2, 3]);
  });
});

describe("8. findById", () => {
  it("找到回傳該元素", () => {
    expect(findById(duels, 3)?.stake).toBe(1.0);
  });
  it("找不到回傳 undefined", () => {
    expect(findById(duels, 99)).toBeUndefined();
  });
  it("泛型:別的形狀也能用", () => {
    const users = [{ id: 7, name: "neo" }];
    expect(findById(users, 7)?.name).toBe("neo");
  });
});
