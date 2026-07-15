import { describe, expect, it } from "vitest";
import { FakeRpc, RpcError } from "./rpc";
import {
  blockTimes,
  chunkEnd,
  currentHead,
  parseCheckpointFile,
  pingAll,
  pingSafe,
  planChunks,
  scanStart,
  scanWindow,
  withRetry,
} from "./exercises";

describe("1. currentHead", () => {
  it("回鏈頭數字(不是 Promise 物件)", async () => {
    expect(await currentHead(new FakeRpc(123))).toBe(123);
  });
});

describe("2. scanWindow", () => {
  it("鏈頭+書籤包成物件", async () => {
    expect(await scanWindow(new FakeRpc(50, 30))).toEqual({ head: 50, checkpoint: 30 });
  });
  it("沒掃過:checkpoint 是 null", async () => {
    expect(await scanWindow(new FakeRpc(50))).toEqual({ head: 50, checkpoint: null });
  });
});

describe("3. scanStart(ex8 零件:null 書籤)", () => {
  it("書籤 null → 從 deployBlock 開始", async () => {
    expect(await scanStart(new FakeRpc(100, null), 42)).toBe(42);
  });
  it("書籤有值 → 下一格", async () => {
    expect(await scanStart(new FakeRpc(100, 70), 42)).toBe(71);
  });
  it("書籤是 0 也是有值(0 不是 null!)→ 1", async () => {
    expect(await scanStart(new FakeRpc(100, 0), 42)).toBe(1);
  });
});

describe("4. chunkEnd(ex6 零件:邊界算術)", () => {
  it("額度用好用滿:from=1, chunkSize=10 → 10(含頭尾)", () => {
    expect(chunkEnd(1, 10, 999)).toBe(10);
  });
  it("被 limit 擋住:limit=7 → 7", () => {
    expect(chunkEnd(1, 10, 7)).toBe(7);
  });
  it("from 不從 1 開始也對:from=11, chunkSize=10 → 20", () => {
    expect(chunkEnd(11, 10, 999)).toBe(20);
  });
});

describe("5. planChunks(ex6 零件:分段迴圈)", () => {
  it("首尾相接,尾段吃剩下的", () => {
    expect(planChunks(1, 25, 10)).toEqual([
      { from: 1, to: 10 },
      { from: 11, to: 20 },
      { from: 21, to: 25 },
    ]);
  });
  it("整除貼齊:不多一段", () => {
    expect(planChunks(1, 20, 10)).toEqual([
      { from: 1, to: 10 },
      { from: 11, to: 20 },
    ]);
  });
  it("from > to → 空陣列", () => {
    expect(planChunks(8, 7, 10)).toEqual([]);
  });
});

describe("6. parseCheckpointFile(ex7 零件:try/catch)", () => {
  it("合法數字 JSON → 數字", () => {
    expect(parseCheckpointFile("42")).toBe(42);
  });
  it("半截垃圾 → null(不准爆)", () => {
    expect(parseCheckpointFile('{"lastBl')).toBeNull();
  });
  it("合法 JSON 但不是數字 → null", () => {
    expect(parseCheckpointFile('"hello"')).toBeNull();
    expect(parseCheckpointFile('{"a":1}')).toBeNull();
  });
});

describe("7. pingSafe(ex8 零件:只接認識的錯)", () => {
  it("活的 → true", async () => {
    expect(await pingSafe(new FakeRpc(1), "0xaaa")).toBe(true);
  });
  it("RpcError → false", async () => {
    const rpc = new FakeRpc(1);
    rpc.armFlaky("0xbbb");
    expect(await pingSafe(rpc, "0xbbb")).toBe(false);
  });
  it("別種錯不准吞,原樣往上丟", async () => {
    const rpc = new FakeRpc(1);
    rpc.ping = async () => {
      throw new TypeError("bug in my code");
    };
    await expect(pingSafe(rpc, "0xccc")).rejects.toThrow(TypeError);
  });
});

describe("8. pingAll(ex8 零件:兩本帳迴圈)", () => {
  it("活的進 ok、爆的進 failed,一家爆不中斷整隊", async () => {
    const rpc = new FakeRpc(1);
    rpc.armFlaky("0xbbb");
    expect(await pingAll(rpc, ["0xaaa", "0xbbb", "0xccc"])).toEqual({
      ok: ["0xaaa", "0xccc"],
      failed: ["0xbbb"],
    });
  });
  it("空清單 → 兩本空帳", async () => {
    expect(await pingAll(new FakeRpc(1), [])).toEqual({ ok: [], failed: [] });
  });
});

describe("9. blockTimes(Promise.all 平行)", () => {
  it("結果照原順序", async () => {
    const rpc = new FakeRpc(999);
    expect(await blockTimes(rpc, [3, 1, 7])).toEqual([3000, 1000, 7000]);
  });
  it("必須平行:逐個 await 會被抓(peakActive 只剩 1)", async () => {
    const rpc = new FakeRpc(999);
    await blockTimes(rpc, [1, 2, 3, 4, 5]);
    expect(rpc.peakActive).toBeGreaterThan(1);
  });
});

describe("10. withRetry(重試)", () => {
  function flakyFn(failTimes: number) {
    let calls = 0;
    const fn = async (): Promise<string> => {
      calls++;
      if (calls <= failTimes) throw new RpcError("boom");
      return "data";
    };
    return { fn, calls: () => calls };
  }

  it("前兩次爆、第三次成功:attempts=3 → 拿到資料", async () => {
    const { fn, calls } = flakyFn(2);
    expect(await withRetry(fn, 3)).toBe("data");
    expect(calls()).toBe(3);
  });
  it("次數用完還在爆 → 丟最後的錯", async () => {
    const { fn, calls } = flakyFn(99);
    await expect(withRetry(fn, 2)).rejects.toThrow(RpcError);
    expect(calls()).toBe(2);
  });
  it("別種錯不重試,立刻往上丟", async () => {
    let calls = 0;
    const fn = async (): Promise<string> => {
      calls++;
      throw new TypeError("bug");
    };
    await expect(withRetry(fn, 5)).rejects.toThrow(TypeError);
    expect(calls).toBe(1);
  });
});
