// ============================================================
// Day 3 正式 — async 10 題(主題:async/await、try/catch、
// Promise.all vs 序列、重試)
//
// 🎯 特別版:這 10 題同時是「eventscope 階梯三的零件拆解包」。
// 你在 ex6/ex7/ex8 卡住的每個點,這裡都拆成一顆獨立小題。
// 題目標頭有標 [ex? 零件],練完回去組裝 ex8 會突然變簡單。
//
// 過關 = 兩道門都綠:
//   pnpm test day3        ← 行為對
//   pnpm typecheck        ← 型別 0 錯
//
// 先讀 00-async-primer.ts(1hr 範本時間),語法都在裡面。
// 卡超過 15 分鐘 → 看檔案底部 HINT。
// (timeout 主題挪到 Day 6 跟退避重試一起,今天不考。)
// ============================================================

import { aL } from "vitest/dist/chunks/reporters.d.BuRON0I0.js";
import { FakeRpc, RpcError } from "./rpc";

// ---- 1. async 起手式 [熱身] ----
// 問鏈現在的高度,原樣回傳。重點:簽名怎麼寫、await 怎麼用。
export async function currentHead(rpc: FakeRpc): Promise<number> {
  // TODO
  return await rpc.getBlockNumber();
}

// ---- 2. 連續兩個 await + 組物件 [熱身] ----
// 鏈頭和書籤都問一次,包成一個物件回傳。
export async function scanWindow(
  rpc: FakeRpc,
): Promise<{ head: number; checkpoint: number | null }> {
  // TODO
  const heade = await rpc.getBlockNumber();
  const check = await rpc.getCheckpoint();
  return {head:heade, checkpoint:check};
}

// ---- 3. null 書籤 → 起點 [ex8 零件] ----
// 書籤是 null(從沒掃過)→ 起點就是 deployBlock 本人;
// 書籤有值 → 起點是書籤的下一格。
// (這正是 ex8 裡「沒掃過該從哪開始」那一步。)
export async function scanStart(rpc: FakeRpc, deployBlock: number): Promise<number> {
  // TODO
  const check = await rpc.getCheckpoint();
  if(check === null){
    return deployBlock;
  }
  return check + 1;
}

// ---- 4. 邊界算術 [ex6 零件,同步題] ----
// 一段從 from 開始、一次最多涵蓋 chunkSize 個區塊(含頭尾)、
// 但不准超過 limit。回這段的「尾」。
// 驗算:from=1, chunkSize=10, limit=999 → 10;limit=7 → 7。
export function chunkEnd(from: number, chunkSize: number, limit: number): number {
  // TODO
  const candidate = from + chunkSize - 1;
  return Math.min(candidate,limit); 
}

// ---- 5. 分段計畫表 [ex6 零件,同步題] ----
// 把 from~to 切成首尾相接的段,每段 ≤ chunkSize。
// from > to → 空陣列(沒東西好掃)。
// 驗算:(1, 25, 10) → [{1,10},{11,20},{21,25}]
export function planChunks(
  from: number,
  to: number,
  chunkSize: number,
): Array<{ from: number; to: number }> {
  // TODO
  const res : Array <{ from: number; to: number}> = [];
  
  while (from <= to){
    const end = Math.min(from + chunkSize -1, to)
  res.push({
    from,
    to: end
  });
  from = end + 1;
  }
  return res;
}

// ---- 6. try/catch 起手式 [ex7 零件,同步題] ----
// 讀回來的書籤檔內容可能是垃圾。JSON.parse 成功且是 number → 回那個數字;
// parse 爆掉、或 parse 出來不是 number → 回 null。
export function parseCheckpointFile(raw: string): number | null {
  // TODO
  try{
    const V = JSON.parse(raw);
    if(typeof V !== "number"){
      return null;
    }
    return V;
  }
  catch {
    return null;
  }
}

// ---- 7. 只接認識的錯 [ex8 零件] ----
// ping 這家合約:成功 → true;爆 RpcError → false;
// 爆「其他種」錯 → 不准吞,原樣往上丟。
export async function pingSafe(rpc: FakeRpc, addr: string): Promise<boolean> {
  // TODO
  try{
    await rpc.ping(addr);
    return true;
  }
  catch(err) {
    if(err instanceof RpcError){
      return false;
    }
    throw err;
  }
}

// ---- 8. 兩本帳迴圈 [ex8 零件] ----
// 逐家 ping(序列迴圈),活的進 ok、爆 RpcError 的進 failed,
// 一家爆不准中斷整隊。(可以用你第 7 題寫好的零件。)
export async function pingAll(
  rpc: FakeRpc,
  addrs: string[],
): Promise<{ ok: string[]; failed: string[] }> {
  // TODO
  const ok : string[] = [];
  const failed : string[] = [];
  for (const addr of addrs){
    const alive = await pingSafe(rpc, addr);

    if(alive){
      ok.push(addr);
    }else{
      failed.push(addr);
    }
  }
  return {
    ok,failed
  };
}

// ---- 9. Promise.all 平行抓 [engine.ts 套路] ----
// 一批區塊號,平行抓各自的時間戳,照原順序回傳陣列。
// ⚠️ 測試會偵測平行度:逐個 await 會被抓(peakActive 只有 1)。
export async function blockTimes(rpc: FakeRpc, blockNumbers: number[]): Promise<number[]> {
  // TODO
    const promises = blockNumbers.map(
    n => rpc.getBlockTime(n)
  );

  return await Promise.all(promises);
}

// ---- 10. 重試 [壓軸:泛型 + async] ----
// 執行 fn;爆 RpcError 就再試,最多總共 attempts 次,
// 次數用完還在爆 → 把最後那個錯丟出去。
// 爆的是別種錯 → 不重試,立刻往上丟。
export async function withRetry<T>(
  fn: () => Promise<T>,
  attempts: number
): Promise<T> {

  let lastError: unknown;

  for (let attempt = 0; attempt < attempts; attempt++) {

    try {
      return await fn();

    } catch (err) {

      if (!(err instanceof RpcError)) {
        throw err;
      }

      lastError = err;
    }
  }

  throw lastError;
}

// ============================================================
// HINT(卡超過 15 分鐘再打開;一次只開你卡的那題)
// ============================================================
// 1: async function 裡 return await rpc.getBlockNumber() 的結果即可。
// 2: 兩行 await 各存一個變數,return { head: 變數, checkpoint: 變數 }。
// 3: 先 await 拿書籤;if (書籤 === null) 走一條路,否則走另一條。
// 4: 兩個候選值取小的:Math.min(候選一, 候選二)。含頭尾 → from + chunkSize - 1。
// 5: while (from <= to) { 算這段的尾(第 4 題!); push;from = 尾 + 1 }。
// 6: try { const v = JSON.parse(raw); ... } catch { return null; }
//    parse 成功後還要 typeof v === "number" 才放行。
// 7: primer 第 4 段的形狀照搬:catch (err) { if (!(err instanceof RpcError)) throw err; ... }
// 8: for...of 迴圈裡呼叫 pingSafe,true 推進 ok、false 推進 failed。
// 9: const promises = blockNumbers.map((n) => rpc.getBlockTime(n)); 然後 Promise.all。
// 10: for 迴圈跑 attempts 次:try { return await fn(); } catch { 認錯→記下來繼續;
//     不認識→throw }。迴圈跑完 throw 記下來的錯。
// ============================================================
