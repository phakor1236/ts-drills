// ============================================================
// Day 1 — 陣列與字串(12 題)
// 資料形狀 = 簡化版 FlipSide Round。型別已給好,你只寫函式身體。
// 每題把 throw 那行刪掉、寫你的實作,存檔看測試變綠。
// 卡超過 15 分鐘 → 看檔案最底下的 HINTS。
// ============================================================

export interface Round {
  id: number;
  creator: string;      // "0x..." 42 字元地址
  side: "up" | "down";  // 開局者押的方向
  stake: number;        // ETH
  status: "open" | "live" | "settled";
}

// ---- 1. 地址縮寫 ----
// "0x1234567890abcdef1234567890abcdef12345678" → "0x1234…5678"
// (前 6 字 + "…" + 後 4 字)
export function shortenAddress(addr: string): string {
  return addr.slice(0,6) + "…" + addr.slice(-4);

}

// ---- 2. 總押注 ----
// 所有 round 的 stake 加總。用 reduce。
export function sumStakes(rounds: Round[]): number {

  return rounds.reduce((a, b) => a + b.stake, 0)
}

// ---- 3. 大廳列表 ----
// 只留 status === "open" 的,並按 stake 由大到小排。
// 注意:不可以改動傳進來的原陣列!
export function openRounds(rounds: Round[]): Round[] {
  return rounds.filter(round => round.status === "open")
  .sort((a, b) => b.stake - a.stake);
  
}

// ---- 4. 狀態統計 ----
// 回傳各狀態的數量,例如 { open: 2, live: 1, settled: 3 }。
// 沒出現的狀態可以不出現在結果裡。
export function countByStatus(rounds: Round[]): Record<string, number> {
  return rounds.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
}

// ---- 5. 找局 ----
// 依 id 找 round,找不到回傳 undefined。
export function findRound(rounds: Round[], id: number): Round | undefined {
  return rounds.find((r) => r.id === id)
}

// ---- 6. 顯示標籤 ----
// 每個 round 變成字串 "#3 · 0.05 ETH"(用樣板字串)。
export function roundLabels(rounds: Round[]): string[] {
  return rounds.map((r) => `#${r.id} · ${r.stake} ETH`);
}

// ---- 7. 去重地址 ----
// 回傳所有 creator 地址,重複只留一個,順序照首次出現。
export function uniqueAddresses(rounds: Round[]): string[] {
  return [...new Set(rounds.map((r) => r.creator))];
}

// ---- 8. 前 N 大 ----
// 按 stake 由大到小取前 n 個。一樣不可以改原陣列。
export function topN(rounds: Round[], n: number): Round[] {
  return [...rounds].sort((a,b) => b.stake - a.stake).slice(0, n);
}

// ---- 9. 分邊 ----
// 拆成 { up: [...], down: [...] } 兩組。
export function splitBySide(rounds: Round[]): { up: Round[]; down: Round[] } {
  return {up: rounds.filter(r => r.side === "up"),
     down: rounds.filter(r => r.side === "down")};
}

// ---- 10. 倒數格式 ----
// 秒數 → "M:SS"。例:75 → "1:15",9 → "0:09",600 → "10:00"。
export function countdown(seconds: number): string {
  return Math.floor(seconds/60) + ":" + String(seconds%60).padStart(2, "0");
}

// ---- 11. 局部更新 ----
// 回傳一個「新的」round:欄位以 patch 為準,其他照舊。
// 不可以改動原本的 round(前端狀態不可變的鐵律)。
export function mergeRound(round: Round, patch: Partial<Round>): Round {
  return {... round, ...patch};
}

// ---- 12. 大廳視圖(綜合題:filter + map + 樣板字串)----
// 規則:只留「open 且不是我開的」局,變成
// { idLabel: "#3", stakeStr: "0.05 ETH", addr: shortenAddress(creator) }
// (可以呼叫你第 1 題寫好的 shortenAddress)
export interface LobbyItem {
  idLabel: string;
  stakeStr: string;
  addr: string;
}
export function lobbyView(rounds: Round[], myAddr: string): LobbyItem[] {
  return rounds.filter((r) => r.status === "open" && r.creator !== myAddr)
  .map((r) => ({
    idLabel: `#${r.id}`,
    stakeStr: `${r.stake} ETH`,
    addr: shortenAddress(r.creator)
  }));
}


/* ============================================================
HINTS(卡 15 分鐘才看!)
 1. addr.slice(0, 6) + "…" + addr.slice(-4)
 2. rounds.reduce((acc, r) => acc + r.stake, 0)
 3. rounds.filter(...) 之後接 .sort((a,b) => b.stake - a.stake)
    filter 回傳的是新陣列,所以接著 sort 不會動到原陣列
 4. reduce 滾一個物件:acc[r.status] = (acc[r.status] ?? 0) + 1
 5. rounds.find((r) => r.id === id)
 6. rounds.map((r) => `#${r.id} · ${r.stake} ETH`)
 7. [...new Set(rounds.map((r) => r.creator))]
 8. [...rounds].sort(...).slice(0, n)
 9. { up: rounds.filter(...), down: rounds.filter(...) }
10. Math.floor(s/60) + ":" + String(s%60).padStart(2, "0")
11. { ...round, ...patch }
12. rounds.filter(...).map((r) => ({ ... }))
============================================================ */
