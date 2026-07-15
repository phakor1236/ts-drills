// ============================================================
// Day 2 前菜 — 型別 4 題(睡前輕量版,約 20-30 分鐘)
// 主題:union narrowing、optional ?、Record<literal, V>、泛型初步
// 每題把 throw 那行刪掉、寫你的實作,存檔看測試變綠。
// 卡超過 15 分鐘 → 看檔案最底下的 HINTS。
// ============================================================

export type Side = "up" | "down";

export interface SettledRound {
  id: number;
  side: Side;
  stake: number;
  winner?: string; // 局還沒結算時,這個欄位不存在
}

// ---- 1. 收窄練習 ----
// 參數可能是三種東西,依型別回不同字串:
//   null            → "(none)"
//   number(局 id) → "#7"
//   string(地址) → 前 6 字 + "…",例 "0x1234…"
// 提示方向:typeof 是你的朋友,strict 模式下不先判斷就用會直接紅。
export function labelOf(x: number | string | null): string {
  if (x === null){
    return "(none)" ;
  } 
  if (typeof x === "string"){
    return x.slice(0,6) + "…"; 
  } 
  if (typeof x === "number"){
    return `#${x}`; 
  } 
  return "";
}

// ---- 2. optional 欄位 ----
// winner 存在 → 回傳 winner 原字串;不存在 → 回傳 "pending"。
// 用 ?? 一行解決,不准寫 if。
export function winnerLabel(round: SettledRound): string {
  return round.winner ?? "pending";
}

// ---- 3. 完整鍵的 Record ----
// 統計兩邊各幾局。跟 Day1 第 4 題不同:**沒出現的邊也要是 0**,
// 因為回傳型別是 Record<Side, number>,up/down 兩個鍵都必須在。
// 例:全部押 down 的 3 局 → { up: 0, down: 3 }
export function tallyBySide(rounds: { side: Side }[]): Record<Side, number> {
  const group : Record<Side, number> = {up : 0, down: 0};
  for (const i of rounds) {
    group[i.side] += 1;
  }
  return group;
}

// ---- 4. 泛型初步 ----
// 回傳陣列最後一個元素;空陣列就回 fallback。
// 這題的重點其實是**簽名**:先把 <T> 唸出聲一遍——
// 「不管陣列裝什麼型別,fallback 和回傳值都得是同一種」。
export function lastOrDefault<T>(arr: T[], fallback: T): T {
  return arr.length === 0 ? fallback : arr[arr.length - 1];
}

/* ============================================================
HINTS(卡 15 分鐘才看!)
 1. if (x === null) return "(none)";
    if (typeof x === "number") return `#${x}`;
    走到這裡 TS 已經知道 x 是 string → x.slice(0, 6) + "…"
 2. return round.winner ?? "pending";
 3. 先寫死初始值再累加:
    const acc: Record<Side, number> = { up: 0, down: 0 };
    然後 for / reduce 都行,acc[r.side] += 1
 4. return arr.length === 0 ? fallback : arr[arr.length - 1];
============================================================ */
