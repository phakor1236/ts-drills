// ============================================================
// Day 4 正式 — Map / Set / bigint / Date 10 題
//
// 資料形狀全部來自你的兩個真專案:
//   ChainEvent = eventscope 索引器撈回來的事件
//   Round      = FlipSide 的對局
//
// 過關 = 兩道門都綠:
//   ./node_modules/.bin/vitest run day4   ← 行為對
//   pnpm typecheck                        ← 型別 0 錯
//
// 先讀 00-map-set-bigint-primer.ts(1hr 範本時間),語法都在裡面。
// 卡超過 15 分鐘 → 看檔案底部 HINT。
// ============================================================

export interface ChainEvent {
  name: string; //      "RoundCreated" | "RoundJoined" | ...
  txHash: string; //    "0xabc..."
  logIndex: number; //  同一筆 tx 裡的第幾個事件
  player: string; //    觸發這個事件的地址
  blockTime: number; // 鏈上時間戳(秒)
}

export interface Round {
  id: number;
  status: "Open" | "Locked" | "Settled";
  pot: bigint; //     彩池,單位 wei
  closedAt: number; // 結算時間戳(秒);還沒結算 = 0
}

export interface PlayerStat {
  address: string;
  wins: number;
  totalStaked: bigint; // 累計下注,單位 wei
}

// ---- 1. 事件計數 [熱身:Map 計數套路] ----
// 每種事件名各出現幾次。
// 例:[Created, Joined, Created] → Map { "RoundCreated"→2, "RoundJoined"→1 }
export function countEventsByName(events: ChainEvent[]): Map<string, number> {
  // TODO(動手時刪掉下面這行 throw,換成你的實作)
  const counts = new Map<string, number>();
  for (const e of events) {
    counts.set(e.name, (counts.get(e.name) ?? 0) + 1);
  }
  return counts;
}

// ---- 2. 不重複玩家 [Set 簽到表] ----
// 依「第一次出現的順序」回傳所有不重複的玩家地址。
// 例:[A, B, A, C] 的 player → ["A", "B", "C"]
export function uniquePlayers(events: ChainEvent[]): string[] {
  // TODO(動手時刪掉下面這行 throw,換成你的實作)
  const address = new Set<string>();
  for (const i of events){
    address.add(i.player)
  }
  return[...address];
}

// ---- 3. 事件去重 [eventscope 冪等鐵律的 JS 原生版] ----
// 同一個事件的身分證 = txHash + logIndex 合起來(跟你 events 表的唯一鍵同款)。
// 重複出現的只留第一筆,其他丟掉,順序不變。
// 鑰匙拼法建議沿用你 ex5 解掉陷阱的那招:'|' 在 hex 字元集外,當分隔符安全。
// 例:[{tx:"0xa",log:0}, {tx:"0xa",log:1}, {tx:"0xa",log:0}] → 留前兩筆
export function dedupeEvents(events: ChainEvent[]): ChainEvent[] {
  // TODO(動手時刪掉下面這行 throw,換成你的實作)
  const seen = new Set<string>();
  const res : ChainEvent[] = [];
  for (const i of events){
    const key = `${i.txHash}|${i.logIndex}`;
    if(!seen.has(key)){
      seen.add(key);
      res.push(i);
    }
  }
  return res;
}

// ---- 4. 依狀態分組 [Map groupBy 套路] ----
// 把對局按 status 分籃。沒有任何對局的狀態,Map 裡就不該有那把鑰匙。
// 例:[#1 Open, #2 Settled, #3 Open] → Map { "Open"→[#1,#3], "Settled"→[#2] }
export function groupByStatus(rounds: Round[]): Map<Round["status"], Round[]> {
  // TODO(動手時刪掉下面這行 throw,換成你的實作)
  const stat = new Map<Round["status"], Round[]>();

  for (const round of rounds){
    if(!stat.has(round.status)){
    stat.set(round.status,[]);
    }
    stat.get(round.status)!.push(round);
    
  }
  return stat;

}

// ---- 5. 排行榜 [排序含平手,三把尺] ----
// 回「新陣列」(不准動原陣列),排序規則:
//   第一把尺:wins 多的在前
//   平手 → 第二把尺:totalStaked 大的在前(⚠️ bigint 不能相減當 comparator)
//   再平手 → 第三把尺:address 字典序小的在前
export function rankPlayers(stats: PlayerStat[]): PlayerStat[] {
  // TODO(動手時刪掉下面這行 throw,換成你的實作)
  const result = [...stats]
  result.sort((a, b) => {
    if (a.wins !== b.wins){
      return -1;
    }
    if (a.totalStaked > b.totalStaked){
      return -1
    }
    return a.address.localeCompare(b.address);
  });
  return result;
}

// ---- 6. 成交量 [bigint 熱身:reduce 起始值是 0n 不是 0] ----
// 只有已結算(Settled)的對局才算成交,把它們的 pot 加總。
// 例:[Open 1n, Settled 2n, Settled 3n] → 5n;沒有 Settled → 0n
export function settledVolume(rounds: Round[]): bigint {
  // TODO(動手時刪掉下面這行 throw,換成你的實作)
  let total = 0n;
  for (const round of rounds){
    if(round.status == "Settled"){
      total += round.pot;
    }
  }
  return total;
}

// ---- 7. formatEther 簡化版 [web3 面試特色題] ----
// wei(bigint,保證 ≥ 0n)→ 人看的 ETH 字串。規則:
//   整數部分 = wei 除以 10^18(bigint 除法天生無條件捨去)
//   小數部分 = 餘數,補到 18 位後「去掉尾巴的 0」
//   小數部分全是 0 → 只回整數("1",不是 "1.")
// 例:1500000000000000000n → "1.5";1n → "0.000000000000000001";0n → "0"
export function formatEther(wei: bigint): string {
  // TODO(動手時刪掉下面這行 throw,換成你的實作)
  const base = 10n ** 18n;
  const whole = wei / base;
  const fraction = wei % base;

  if(fraction === 0n){
    return whole.toString();
  }
  let fractionStr = fraction.toString().padStart(18,"0");

  while (fractionStr.endsWith("0")){
    fractionStr = fractionStr.slice(0, -1);
  }
  return `${whole.toString()}.${fractionStr}`;

}

// ---- 8. parseEther 簡化版 [第 7 題的反向] ----
// 人打的 ETH 字串 → wei(bigint)。輸入保證長得像 "2" 或 "1.5"(整數部分一定有)。
// 規則:
//   沒有小數點 → 整數 × 10^18
//   有小數點 → 小數部分右邊補 0 補滿 18 位,跟整數部分各自換算後相加
//   小數超過 18 位 → throw new Error("too many decimals")(wei 已是最小單位,切不動)
// 例:"1.5" → 1500000000000000000n;"0.012" → 12000000000000000n
export function parseEther(eth: string): bigint {
  const base = 10n ** 18n;

  const parts = eth.split(".");

  const whole = BigInt(parts[0]);

  // 沒有小數
  if (parts[1] === undefined) {
    return whole * base;
  }

  const decimal = parts[1];

  // 超過 18 位，小數不能再切
  if (decimal.length > 18) {
    throw new Error("too many decimals");
  }

  // 補滿 18 位
  const decimalWei = BigInt(decimal.padEnd(18, "0"));

  return whole * base + decimalWei;
}
// ---- 9. 倒數計時 [FlipSide countdown 的核心零件] ----
// 給「現在」和「截止」兩個鏈上時間戳(秒),回 "MM:SS" 字串:
//   分、秒都補到至少 2 位("01:05" 不是 "1:5")
//   已到期或超過(now >= end)→ 一律 "00:00"
//   分鐘可以超過兩位(3725 秒 → "62:05")
export function formatCountdown(nowSec: number, endSec: number): string {
  const left = endSec - nowSec;

  if (left <= 0) {
    return "00:00";
  }

  const minutes = Math.floor(left / 60);
  const seconds = left % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

// ---- 10. 每日成交量 [壓軸:Date + groupBy + bigint 三合一] ----
// 只看已結算(Settled)的對局,按「結算那天的 UTC 日期」分組加總彩池。
// 鑰匙 = "YYYY-MM-DD"(closedAt 是秒,Date 吃毫秒,別忘了換算)。
// 例:7/14 結算 2n 和 3n、7/15 結算 5n
//   → Map { "2026-07-14"→5n, "2026-07-15"→5n }
export function dailyVolume(rounds: Round[]): Map<string, bigint> {
  const result = new Map<string, bigint>();

  for (const round of rounds) {
    if (round.status !== "Settled") {
      continue;
    }

    const date = new Date(round.closedAt * 1000)
      .toISOString()
      .slice(0, 10);

    const old = result.get(date) ?? 0n;

    result.set(date, old + round.pot);
  }

  return result;
}
// ============================================================
// HINT(卡超過 15 分鐘再打開;一次只開你卡的那題)
// ============================================================
// 1: primer 第 2 段的 tally 就是這題,鑰匙換成 ev.name。
// 2: primer 第 5 段的去重一行流:先 .map 取出 player,再 [...new Set(...)]。
// 3: 一張 Set 簽到表 + 一個輸出陣列;每筆先拼鑰匙 `${txHash}|${logIndex}`,
//    沒簽過 → 簽到 + push,簽過 → 跳過。
// 4: primer 第 3 段 groupByFirstLetter 就是這題,鑰匙換成 round.status。
// 5: [...stats].sort(...);比較函式裡三段 if:wins 不等 → 相減;
//    totalStaked 不等 → 用 < 判斷回 1 或 -1(不能相減!);最後比 address。
// 6: reduce 的起始值寫 0n;不是 Settled 的回 sum 原樣。
// 7: 除法拿整數、% 拿餘數;餘數 toString 後 padStart(18, "0");
//    尾巴的 0 用 while (str.endsWith("0")) str = str.slice(0, -1) 剪掉。
// 8: split(".") 後看陣列第二格是不是 undefined;有小數 → padEnd(18, "0");
//    長度 > 18 先 throw。
// 9: 剩餘秒數 = end - now;≤ 0 先擋掉;分 = Math.floor(left / 60)、秒 = left % 60;
//    兩個都 String(...).padStart(2, "0")。
// 10: 第 4 題的 groupBy + 第 6 題的 bigint 加總合體;
//     鑰匙 = new Date(秒 * 1000).toISOString().slice(0, 10)。
// ============================================================
