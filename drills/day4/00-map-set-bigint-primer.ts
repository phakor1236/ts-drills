// ============================================================
// Day 4 範本 — Map / Set / bigint / Date(先讀這個,約 1hr,不是題目)
//
// 貫穿比喻:
//   Map    = 帶編號的置物櫃。同一把鑰匙才開得到同一格——
//            就是你階梯二的鐵律「存和問要用同一套鑰匙」,今天練它的 JS 原生版。
//   Set    = 門口簽到表。只記「這個人來過沒有」,不記他帶了什麼。
//   bigint = 不會爆格的算盤。number 只有 53 格安全位(2^53 ≈ 9 × 10^15),
//            但 1 ETH = 10^18 wei,一筆就爆格——所以鏈上金額必須用 bigint。
//   Date   = 鏈上時間戳是「秒」,JS 的 Date 吃「毫秒」,進門先 ×1000。
// ============================================================

// ---- 1. Map 基本動作:置物櫃的四個按鈕 ----
const locker = new Map<string, number>();
locker.set("0xAAA", 3); //  放進去(同鑰匙再 set = 覆蓋)
locker.get("0xAAA"); //     拿出來 → 3
locker.get("0xZZZ"); //     沒這格 → undefined(不會爆錯!)
locker.has("0xZZZ"); //     問「有沒有這格」→ false
locker.size; //             有幾格 → 1

// ⚠️ get 的回傳型別是「V | undefined」,strict 模式下要先接住:
const maybe = locker.get("0xZZZ") ?? 0; // 沒有就當 0(?? 是 Day1 學過的)
void maybe;

// ---- 2. Map 計數套路(出現率最高,背下來)----
// 「拿舊值(沒有就 0)→ 加 1 → 放回去」三步:
function tally(words: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const w of words) {
    counts.set(w, (counts.get(w) ?? 0) + 1);
  }
  return counts;
}
void tally;

// ---- 3. Map groupBy 套路(第二常考)----
// 「拿舊籃子(沒有就給個空的)→ 丟進去 → 放回去」:
function groupByFirstLetter(words: string[]): Map<string, string[]> {
  const groups = new Map<string, string[]>();
  for (const w of words) {
    const bucket = groups.get(w[0]) ?? []; // 沒這籃 → 先拿空籃
    bucket.push(w);
    groups.set(w[0], bucket); // 放回去(第一次是新籃,之後是同一個籃)
  }
  return groups;
}
void groupByFirstLetter;

// ---- 4. Map 遍歷:一次吐一對 [鑰匙, 值] ----
function total(counts: Map<string, number>): number {
  let sum = 0;
  for (const [word, n] of counts) {
    // 解構成兩個變數
    void word;
    sum += n;
  }
  return sum;
}
void total;
// 只要鑰匙:[...counts.keys()];只要值:[...counts.values()]
// (Map 不是陣列,想用陣列方法要先 [...] 攤開)

// ---- 5. Set:簽到表 ----
const seen = new Set<string>();
seen.add("0xAAA"); // 簽到(重複簽不會多一筆)
seen.has("0xAAA"); // 來過嗎 → true
seen.size; //         幾個不同的人 → 1

// 陣列去重一行流(保留第一次出現的順序):
const dedup = [...new Set(["a", "b", "a", "c"])]; // → ["a","b","c"]
void dedup;

// ---- 6. sort 平手鏈(Day1 sort 的進階版)----
// comparator 回負數 = a 排前面;回 0 = 平手 → 該用下一把尺了。
// number 的多把尺可以用 || 串:前一把尺回 0(falsy)才輪到下一把。
const board = [...[{ wins: 2, name: "bob" }, { wins: 2, name: "amy" }]].sort(
  (a, b) => b.wins - a.wins || (a.name < b.name ? -1 : 1),
); //   ↑ 勝場多在前        ↑ 平手 → 名字字典序小在前
void board;
// ⚠️ [...arr].sort:sort 會改原陣列,先 [...] 複製一份再排才不動到原本的。
// ⚠️ 字串比大小用 < 或 >(字典序),不能相減。

// ---- 7. bigint:不會爆格的算盤 ----
const oneEth = 10n ** 18n; //     字面量尾巴掛 n;次方用 **
const twoEth = oneEth * 2n; //    四則運算照常,但「全隊都要是 bigint」
// const bad = oneEth + 1;        ← 紅字!bigint 和 number 嚴禁混算
const fromStr = BigInt("1500000000000000000"); // 字串 → bigint
const backToStr = fromStr.toString(); //           bigint → 字串
void twoEth;
void backToStr;

// 除法是「無條件捨去」的整數除法(這是 formatEther 的核心零件):
const q = 7n / 2n; //   → 3n(不是 3.5,bigint 沒有小數)
const r = 7n % 2n; //   → 1n(餘數,被捨掉的部分從這撿回來)
void q;
void r;

// ⚠️ 比大小可以用 < > === ,但 Math.min/Math.max 不吃 bigint:
const smaller = q < r ? q : r; // 自己寫三元
void smaller;
// ⚠️ sort 的 comparator 必須回 number,bigint 相減回的是 bigint → 紅字。
//    排 bigint 欄位要展開寫:(a, b) => (a.pot < b.pot ? 1 : a.pot > b.pot ? -1 : 0)

// ---- 8. 字串工具箱(formatEther / 倒數計時會用到)----
"5".padStart(2, "0"); //          → "05"(補到至少 2 位,倒數計時用)
"12".padEnd(18, "0"); //          → "120000000000000000"(右邊補 0,parseEther 用)
"1200".endsWith("0"); //          → true
"1200".slice(0, -1); //           → "120"(去掉最後一個字)
"1.5".split("."); //              → ["1", "5"];沒有點 → ["1"](長度 1)
"1.5".includes("."); //           → true

// ---- 9. Date:秒 vs 毫秒 ----
const chainTs = 1_784_808_000; //          鏈上給的是「秒」
const d = new Date(chainTs * 1000); //     Date 吃「毫秒」→ ×1000
d.toISOString(); //                        → "2026-07-23T12:00:00.000Z"(固定 UTC)
d.toISOString().slice(0, 10); //           → "2026-07-23"(取日期就切前 10 個字)
Math.floor(Date.now() / 1000); //          反向:現在的「秒」時間戳

export {};
