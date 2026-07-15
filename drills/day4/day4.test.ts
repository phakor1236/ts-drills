import { describe, expect, it } from "vitest";
import {
  type ChainEvent,
  type PlayerStat,
  type Round,
  countEventsByName,
  dailyVolume,
  dedupeEvents,
  formatCountdown,
  formatEther,
  groupByStatus,
  parseEther,
  rankPlayers,
  settledVolume,
  uniquePlayers,
} from "./exercises";

// ---- 測試資料工廠(每筆給合理預設,測試裡只覆蓋在意的欄位)----
function ev(overrides: Partial<ChainEvent> = {}): ChainEvent {
  return {
    name: "RoundCreated",
    txHash: "0xaaa",
    logIndex: 0,
    player: "0xP1",
    blockTime: 1_752_480_000,
    ...overrides,
  };
}

function round(overrides: Partial<Round> = {}): Round {
  return { id: 1, status: "Open", pot: 0n, closedAt: 0, ...overrides };
}

// 秒級 UTC 時間戳的小工具(鏈上時間戳都是秒)
function utcSec(y: number, m: number, d: number, h = 12): number {
  return Math.floor(Date.UTC(y, m - 1, d, h) / 1000);
}

describe("1. countEventsByName — Map 計數", () => {
  it("每種事件名各數各的", () => {
    const events = [
      ev({ name: "RoundCreated" }),
      ev({ name: "RoundJoined" }),
      ev({ name: "RoundCreated" }),
    ];
    expect(countEventsByName(events)).toEqual(
      new Map([
        ["RoundCreated", 2],
        ["RoundJoined", 1],
      ]),
    );
  });

  it("空陣列 → 空 Map", () => {
    expect(countEventsByName([]).size).toBe(0);
  });
});

describe("2. uniquePlayers — Set 去重保序", () => {
  it("重複的只留第一次,順序不變", () => {
    const events = [
      ev({ player: "0xA" }),
      ev({ player: "0xB" }),
      ev({ player: "0xA" }),
      ev({ player: "0xC" }),
    ];
    expect(uniquePlayers(events)).toEqual(["0xA", "0xB", "0xC"]);
  });

  it("空陣列 → 空陣列", () => {
    expect(uniquePlayers([])).toEqual([]);
  });
});

describe("3. dedupeEvents — 冪等鑰匙 txHash+logIndex", () => {
  it("同 txHash 不同 logIndex 是不同事件,都要留", () => {
    const events = [
      ev({ txHash: "0xa", logIndex: 0 }),
      ev({ txHash: "0xa", logIndex: 1 }),
    ];
    expect(dedupeEvents(events)).toHaveLength(2);
  });

  it("完全同鑰匙的重複只留第一筆", () => {
    const first = ev({ txHash: "0xa", logIndex: 0, player: "0xFIRST" });
    const dup = ev({ txHash: "0xa", logIndex: 0, player: "0xDUP" });
    const result = dedupeEvents([first, dup]);
    expect(result).toHaveLength(1);
    expect(result[0].player).toBe("0xFIRST");
  });

  it("沒有重複 → 原樣全留、順序不變", () => {
    const events = [
      ev({ txHash: "0xa", logIndex: 0 }),
      ev({ txHash: "0xb", logIndex: 0 }),
      ev({ txHash: "0xc", logIndex: 5 }),
    ];
    expect(dedupeEvents(events)).toEqual(events);
  });
});

describe("4. groupByStatus — Map groupBy", () => {
  it("按狀態分籃,同籃保序", () => {
    const rounds = [
      round({ id: 1, status: "Open" }),
      round({ id: 2, status: "Settled" }),
      round({ id: 3, status: "Open" }),
    ];
    const groups = groupByStatus(rounds);
    expect(groups.get("Open")?.map((r) => r.id)).toEqual([1, 3]);
    expect(groups.get("Settled")?.map((r) => r.id)).toEqual([2]);
  });

  it("沒出現的狀態不該有鑰匙", () => {
    const groups = groupByStatus([round({ status: "Open" })]);
    expect(groups.size).toBe(1);
    expect(groups.has("Locked")).toBe(false);
  });
});

describe("5. rankPlayers — 三把尺排序", () => {
  const stat = (
    address: string,
    wins: number,
    totalStaked: bigint,
  ): PlayerStat => ({ address, wins, totalStaked });

  it("第一把尺:wins 多的在前", () => {
    const ranked = rankPlayers([stat("0xa", 1, 0n), stat("0xb", 3, 0n)]);
    expect(ranked.map((s) => s.address)).toEqual(["0xb", "0xa"]);
  });

  it("wins 平手 → totalStaked 大的在前(bigint)", () => {
    const ranked = rankPlayers([
      stat("0xa", 2, 100n),
      stat("0xb", 2, 200n),
    ]);
    expect(ranked.map((s) => s.address)).toEqual(["0xb", "0xa"]);
  });

  it("兩把尺都平 → address 字典序小的在前", () => {
    const ranked = rankPlayers([
      stat("0xccc", 2, 100n),
      stat("0xaaa", 2, 100n),
    ]);
    expect(ranked.map((s) => s.address)).toEqual(["0xaaa", "0xccc"]);
  });

  it("綜合戰:三把尺同場", () => {
    const ranked = rankPlayers([
      stat("0xccc", 2, 100n),
      stat("0xbob", 3, 50n),
      stat("0xaaa", 2, 100n),
      stat("0xdav", 2, 200n),
    ]);
    expect(ranked.map((s) => s.address)).toEqual([
      "0xbob",
      "0xdav",
      "0xaaa",
      "0xccc",
    ]);
  });

  it("不准動原陣列", () => {
    const input = [stat("0xa", 1, 0n), stat("0xb", 3, 0n)];
    rankPlayers(input);
    expect(input.map((s) => s.address)).toEqual(["0xa", "0xb"]);
  });
});

describe("6. settledVolume — bigint 加總", () => {
  it("只算 Settled 的 pot", () => {
    const rounds = [
      round({ status: "Open", pot: 1n }),
      round({ status: "Settled", pot: 2n }),
      round({ status: "Settled", pot: 3n }),
      round({ status: "Locked", pot: 10n }),
    ];
    expect(settledVolume(rounds)).toBe(5n);
  });

  it("沒有 Settled → 0n", () => {
    expect(settledVolume([round({ status: "Open", pot: 7n })])).toBe(0n);
    expect(settledVolume([])).toBe(0n);
  });

  it("真實 wei 量級不掉精度(這就是不能用 number 的原因)", () => {
    const rounds = [
      round({ status: "Settled", pot: 10n ** 18n }),
      round({ status: "Settled", pot: 1n }),
    ];
    expect(settledVolume(rounds)).toBe(1000000000000000001n);
  });
});

describe("7. formatEther — wei 轉人話", () => {
  it("整數 ETH", () => {
    expect(formatEther(1000000000000000000n)).toBe("1");
    expect(formatEther(0n)).toBe("0");
  });

  it("帶小數,尾巴的 0 要剪掉", () => {
    expect(formatEther(1500000000000000000n)).toBe("1.5");
    expect(formatEther(12000000000000000n)).toBe("0.012");
  });

  it("最小單位:1 wei", () => {
    expect(formatEther(1n)).toBe("0.000000000000000001");
  });

  it("整數 + 小數混合", () => {
    expect(formatEther(2030000000000000000n)).toBe("2.03");
  });
});

describe("8. parseEther — 人話轉 wei", () => {
  it("純整數", () => {
    expect(parseEther("1")).toBe(1000000000000000000n);
    expect(parseEther("0")).toBe(0n);
  });

  it("帶小數", () => {
    expect(parseEther("1.5")).toBe(1500000000000000000n);
    expect(parseEther("0.012")).toBe(12000000000000000n);
  });

  it("剛好 18 位小數 = 1 wei", () => {
    expect(parseEther("0.000000000000000001")).toBe(1n);
  });

  it("超過 18 位小數 → 丟錯", () => {
    expect(() => parseEther("1.0000000000000000001")).toThrow(
      "too many decimals",
    );
  });

  it("跟 formatEther 互為鏡像", () => {
    expect(formatEther(parseEther("2.03"))).toBe("2.03");
  });
});

describe("9. formatCountdown — MM:SS", () => {
  it("一般倒數,分秒都補零", () => {
    expect(formatCountdown(0, 65)).toBe("01:05");
    expect(formatCountdown(0, 600)).toBe("10:00");
  });

  it("到期或已超過 → 00:00", () => {
    expect(formatCountdown(100, 100)).toBe("00:00");
    expect(formatCountdown(200, 100)).toBe("00:00");
  });

  it("分鐘破兩位照印", () => {
    expect(formatCountdown(0, 3725)).toBe("62:05");
  });

  it("用真實時間戳也一樣(差 90 秒)", () => {
    const now = utcSec(2026, 7, 15);
    expect(formatCountdown(now, now + 90)).toBe("01:30");
  });
});

describe("10. dailyVolume — Date + groupBy + bigint 壓軸", () => {
  it("同一天的 Settled 加在一起,不同天分開", () => {
    const rounds = [
      round({ status: "Settled", pot: 2n, closedAt: utcSec(2026, 7, 14, 3) }),
      round({ status: "Settled", pot: 3n, closedAt: utcSec(2026, 7, 14, 20) }),
      round({ status: "Settled", pot: 5n, closedAt: utcSec(2026, 7, 15) }),
    ];
    expect(dailyVolume(rounds)).toEqual(
      new Map([
        ["2026-07-14", 5n],
        ["2026-07-15", 5n],
      ]),
    );
  });

  it("沒結算的不算,即使 closedAt 有值", () => {
    const rounds = [
      round({ status: "Open", pot: 9n, closedAt: utcSec(2026, 7, 14) }),
      round({ status: "Settled", pot: 1n, closedAt: utcSec(2026, 7, 14) }),
    ];
    expect(dailyVolume(rounds)).toEqual(new Map([["2026-07-14", 1n]]));
  });

  it("空輸入 → 空 Map", () => {
    expect(dailyVolume([]).size).toBe(0);
  });
});
