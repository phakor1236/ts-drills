import { describe, expect, it } from "vitest";
import { evens } from "./00-example";
import {
  countByStatus,
  countdown,
  findRound,
  lobbyView,
  mergeRound,
  openRounds,
  roundLabels,
  shortenAddress,
  splitBySide,
  sumStakes,
  topN,
  uniqueAddresses,
  type Round,
} from "./exercises";

const A = "0x1234567890abcdef1234567890abcdef12345678";
const B = "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd";
const C = "0x9999888877776666555544443333222211110000";

const rounds: Round[] = [
  { id: 0, creator: A, side: "up", stake: 0.05, status: "settled" },
  { id: 1, creator: B, side: "down", stake: 0.25, status: "open" },
  { id: 2, creator: A, side: "up", stake: 0.1, status: "open" },
  { id: 3, creator: C, side: "down", stake: 0.02, status: "live" },
  { id: 4, creator: B, side: "up", stake: 0.5, status: "open" },
];

describe("00 範本(本來就綠,證明環境正常)", () => {
  it("evens", () => {
    expect(evens([5, 2, 10, 3, 4])).toEqual([2, 4, 10]);
  });
});

describe("1. shortenAddress", () => {
  it("前6 + … + 後4", () => {
    expect(shortenAddress(A)).toBe("0x1234…5678");
    expect(shortenAddress(B)).toBe("0xabcd…abcd");
  });
});

describe("2. sumStakes", () => {
  it("加總", () => {
    expect(sumStakes(rounds)).toBeCloseTo(0.92);
  });
  it("空陣列 = 0", () => {
    expect(sumStakes([])).toBe(0);
  });
});

describe("3. openRounds", () => {
  it("只留 open,stake 大到小", () => {
    expect(openRounds(rounds).map((r) => r.id)).toEqual([4, 1, 2]);
  });
  it("不改原陣列", () => {
    const before = rounds.map((r) => r.id);
    openRounds(rounds);
    expect(rounds.map((r) => r.id)).toEqual(before);
  });
});

describe("4. countByStatus", () => {
  it("統計", () => {
    expect(countByStatus(rounds)).toEqual({ open: 3, live: 1, settled: 1 });
  });
});

describe("5. findRound", () => {
  it("找到", () => {
    expect(findRound(rounds, 3)?.creator).toBe(C);
  });
  it("找不到 = undefined", () => {
    expect(findRound(rounds, 99)).toBeUndefined();
  });
});

describe("6. roundLabels", () => {
  it("樣板字串", () => {
    expect(roundLabels(rounds.slice(0, 2))).toEqual([
      "#0 · 0.05 ETH",
      "#1 · 0.25 ETH",
    ]);
  });
});

describe("7. uniqueAddresses", () => {
  it("去重、保序", () => {
    expect(uniqueAddresses(rounds)).toEqual([A, B, C]);
  });
});

describe("8. topN", () => {
  it("前 2 大", () => {
    expect(topN(rounds, 2).map((r) => r.id)).toEqual([4, 1]);
  });
  it("不改原陣列", () => {
    const before = rounds.map((r) => r.id);
    topN(rounds, 3);
    expect(rounds.map((r) => r.id)).toEqual(before);
  });
});

describe("9. splitBySide", () => {
  it("分邊", () => {
    const { up, down } = splitBySide(rounds);
    expect(up.map((r) => r.id)).toEqual([0, 2, 4]);
    expect(down.map((r) => r.id)).toEqual([1, 3]);
  });
});

describe("10. countdown", () => {
  it("格式 M:SS", () => {
    expect(countdown(75)).toBe("1:15");
    expect(countdown(9)).toBe("0:09");
    expect(countdown(600)).toBe("10:00");
    expect(countdown(0)).toBe("0:00");
  });
});

describe("11. mergeRound", () => {
  it("patch 覆蓋", () => {
    const r = mergeRound(rounds[0], { status: "live", stake: 1 });
    expect(r.status).toBe("live");
    expect(r.stake).toBe(1);
    expect(r.creator).toBe(A); // 沒 patch 的照舊
  });
  it("不改原物件", () => {
    mergeRound(rounds[0], { stake: 999 });
    expect(rounds[0].stake).toBe(0.05);
  });
});

describe("12. lobbyView(綜合)", () => {
  it("排除我的局、轉成視圖", () => {
    expect(lobbyView(rounds, B)).toEqual([
      { idLabel: "#2", stakeStr: "0.1 ETH", addr: "0x1234…5678" },
    ]);
  });
  it("我沒開局時,全部 open 都在", () => {
    expect(lobbyView(rounds, "0x0").length).toBe(3);
  });
});
