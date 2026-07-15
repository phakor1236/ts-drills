// ============================================================
// Day 2 正式 — 純型別 8 題(主題:interface、literal union、
// optional、Record、函式簽名、narrowing、as const、泛型)
//
// 這天的規則跟 Day 1 不同:**大部分函式身體已經寫好**,
// 你要動的是「型別」——把 any 換掉、把太寬的收緊、把紅字修好。
//
// 過關 = 兩道門都綠:
//   pnpm test day2        ← 行為對(runtime)
//   pnpm typecheck        ← 型別對(tsc,一開始會有一堆紅是正常的)
//
// 檔案最底下有「驗收區 _typeChecks」:那是給 tsc 看的考卷,
// 不會被執行、也不准修改。你把題目改對,那區的紅字會自己消失。
// 卡超過 15 分鐘 → 看 HINTS。語法速查區可以隨時看,不算提示。
// ============================================================

// 給好的小工具(非題目)
function shortAddr(addr: string): string {
  return addr.slice(0, 6) + "…" + addr.slice(-4);
}

// ---- 1. 給 JS 補型別(interface + optional ?)----
// 下面是「JS 味」的函式:參數 any,什麼都塞得進去。你的工作:
// (a) 定義並 export 一個 interface Player:
//     addr 是 string、nickname 是 string 但可以沒有、wins 是 number
// (b) 把參數的 any 換成 Player
export interface Player {
  addr: string;
  nickname?: string;
  wins: number;
}
export function playerCard(p: Player): string {
  return `${p.nickname ?? shortAddr(p.addr)} · ${p.wins} wins`;
}

// ---- 2. literal union 收緊簽名(修紅字)----
// Phase 和查表都給好了。問題出在簽名:phase 寫成 string 太寬,
// 所以 (a) MAP[phase] 那行現在是紅的 (b) 呼叫端打錯字抓不到。
// 把參數和回傳值都收緊成 Phase,兩個問題同時消失。
export type Phase = "open" | "live" | "settled";

const NEXT: Record<Phase, Phase> = {
  open: "live",
  live: "settled",
  settled: "settled",
};

export function nextPhase(phase: Phase): Phase {
  return NEXT[phase];
}

// ---- 3. as const + 型別推導 ----
// 目標:SIDES 這個「值」是唯一事實來源,型別要從它推導出來,
// 以後加第三個邊只改陣列、型別自動跟上。
// (a) 給 SIDES 加上 as const
// (b) 把 SideFromList 從 string 改成「用 typeof SIDES 推導出的 union」
//     (推導出來要是 "up" | "down",不是 string)
export const SIDES = ["up", "down"] as const;

export type SideFromList = typeof SIDES[number]; // TODO: 改成從 SIDES 推導

// ---- 4. Record 完整鍵(收緊後補漏)----
// 這張標籤表少了一個 phase,但型別寫成 Record<string, string>,
// 所以 TS 一聲不吭。把型別收緊成 Record<Phase, string>,
// TS 會立刻告訴你少了哪個鍵 → 把它補上(值看測試的期待)。
export const phaseLabels: Record<Phase, string> = {
  open: "開放中",
  live: "對決中",
  settled: "已結算"
};

// ---- 5. discriminated union + narrowing(這題連身體一起寫)----
// EventScope 風格:兩種鏈上事件,共用 kind 欄位當「標籤」。
// (a) 把 DuelEvent 定義成兩個物件形狀的 union:
//     { kind: "created"; id: number; stake: number }
//     { kind: "settled"; id: number; winner: string }
// (b) 實作 describeEvent,用 switch (e.kind) 收窄:
//     created → "#5 created · 0.05 ETH"
//     settled → "#5 won by 0x1234…5678"(winner 用 shortAddr 縮)
// 重點體驗:進了 case 之後,TS 自動知道哪些欄位存在。
export type DuelEvent =  |{
  kind: "created"; 
  id: number; 
  stake: number
}
| { kind: "settled";
   id: number; 
   winner: string };
 // TODO: 改成 union

export function describeEvent(e: DuelEvent): string {
  switch (e.kind) {
    case "created":
      return `#${e.id} created · ${e.stake} ETH`;

    case "settled":
      return `#${e.id} won by ${shortAddr(e.winner)}`;
  }
}

// ---- 6. optional 欄位修紅字(strict null check)----
// winner 是 optional,所以 r.winner 是 string | undefined,
// 直接塞給 shortAddr(要 string)→ 紅。
// 規則:有 winner → shortAddr(winner);沒有 → "TBD"。
// 禁用 ! 非空斷言(那是把安全帽摘掉,不是修好)。
export interface SettledDuel {
  id: number;
  winner?: string;
}

export function winnerShort(r: SettledDuel): string {
  if (r.winner === undefined){
  return "TBD"
  }
  return shortAddr(r.winner);
}

// ---- 7. callback 的函式型別 ----
// 身體寫好了,把兩個 any 換掉:
//   duels    → Duel 的陣列
//   selector → 「吃一個 Duel、回傳 number」的函式
// 換對之後,呼叫端寫 (d) => d.stake 時 d 會自動推論成 Duel。
export interface Duel {
  id: number;
  stake: number;
  phase: Phase;
}

export function sortDuels(duels: Duel[], selector: (d:Duel) => number): Duel[] {
  return [...duels].sort((a, b) => selector(a) - selector(b));
}

// ---- 8. 泛型 + constraint(Day2 大魔王)----
// 把 any 全換掉,寫成泛型:
//   「任何『有 id: number 欄位』的東西的陣列」都能查,
//   回傳值保留原本的型別(T 或 undefined),不是 any。
// 提示方向:constraint 的關鍵字是 extends,寫在 <> 裡面。
export function findById<T extends {id: number}>(items: T[], id: number): T | undefined {
  
  return items.find((x: any) => x.id === id);
}

/* ============================================================
語法速查(隨時可看,不算提示——名字故意跟題目無關)
  interface Animal { name: string; nickname?: string }   ← ? 是可省略
  type Mood = "happy" | "sleepy";                        ← literal union
  const COLORS = ["red", "blue"] as const;
  type Color = (typeof COLORS)[number];                  ← 從值推導型別
  const dict: Record<Mood, string> = { happy: "!", sleepy: "zzz" };
  function feed(a: Animal, pick: (x: Animal) => number): void {}
  function first<T extends { name: string }>(xs: T[]): T | undefined {
    return xs[0];
  }
  switch (a.kind) { case "cat": ...; break; default: ... }
============================================================ */

// ============================================================
// 驗收區:只給 tsc 看,不會執行、不准修改。
// 每行 @ts-expect-error 的意思是「這行**必須**紅」——
// 題目還沒改對時它不紅,tsc 反而會報 unused directive(這就是你的紅燈)。
// ============================================================
const A_ = "0x1234567890abcdef1234567890abcdef12345678";

export function _typeChecks(): void {
  // Q1
  playerCard({ addr: A_, wins: 3 }); // nickname 可省略 → 要能過
  // @ts-expect-error wins 必須是 number
  playerCard({ addr: A_, nickname: "neo", wins: "3" });
  // @ts-expect-error 少了 addr
  playerCard({ wins: 3 });

  // Q2
  // @ts-expect-error 打錯字要被抓
  nextPhase("setled");
  const p2: Phase = nextPhase("open"); // 回傳值要能塞回 Phase
  void p2;

  // Q3
  const ok3: SideFromList = "up";
  void ok3;
  // @ts-expect-error "left" 不是合法的邊
  const bad3: SideFromList = "left";
  void bad3;

  // Q5
  // @ts-expect-error kind 只能是 created 或 settled
  describeEvent({ kind: "cancelled", id: 1 });

  // Q7
  const duels: Duel[] = [
    { id: 1, stake: 0.05, phase: "open" },
    { id: 2, stake: 0.2, phase: "live" },
  ];
  sortDuels(duels, (d) => d.stake); // d 要自動推論成 Duel,不用手動標
  // @ts-expect-error selector 必須回傳 number
  sortDuels(duels, (d) => d.phase);

  // Q8
  const hit = findById(duels, 1);
  hit?.stake; // 寫對之後才點得出 stake:T 被保留了
  // @ts-expect-error 回傳是 Duel | undefined,不是 string(any 會讓這行意外通過)
  const wrong8: string = findById(duels, 1);
  void wrong8;
  // @ts-expect-error 陣列元素必須有 id: number
  findById(["a", "b"], 1);
}

/* ============================================================
HINTS(卡 15 分鐘才看!)
 1. export interface Player { addr: string; nickname?: string; wins: number }
    然後 p: Player
 2. nextPhase(phase: Phase): Phase
 3. ["up", "down"] as const;
    type SideFromList = (typeof SIDES)[number]
 4. Record<Phase, string>,補 settled 鍵(值看 day2.test.ts 的期待)
 5. type DuelEvent =
      | { kind: "created"; id: number; stake: number }
      | { kind: "settled"; id: number; winner: string };
    switch (e.kind) { case "created": return `...`; case "settled": return `...` }
 6. if (r.winner === undefined) return "TBD"; 之後 r.winner 已被收窄成 string
    (?? 在這裡也行:r.winner 先判斷再用,或三元)
 7. sortDuels(duels: Duel[], selector: (d: Duel) => number): Duel[]
 8. findById<T extends { id: number }>(items: T[], id: number): T | undefined
============================================================ */
