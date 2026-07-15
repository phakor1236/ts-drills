// ============================================================
// Day 3 範本 — async 心智模型(先讀這個,約 1hr,不是題目)
//
// 貫穿比喻:餐廳取餐呼叫器。
//   呼叫器 = Promise(「餐好了會叫你」的承諾,不是餐本身)
//   await  = 站在櫃檯前等到呼叫器響,拿到真的餐才走
// ============================================================

// ---- 1. async 函式的形狀 ----
// 在 function 前面加 async,它的回傳值就自動被包成 Promise。
// 簽名寫 Promise<裡面裝什麼>:
async function makeCoffee(): Promise<string> {
  return "latte"; // 你 return 的是字串,呼叫的人拿到的是 Promise<string>
}

// ---- 2. await:把呼叫器換成真的餐 ----
// 只有在 async 函式裡面才能用 await。
async function breakfast(): Promise<string> {
  const cup = await makeCoffee(); // cup 是 string("latte"),不是 Promise
  return cup + " + toast";
}

// ---- 3. 忘記 await 的經典災難 ----
async function wrong(): Promise<void> {
  const cup = makeCoffee(); // ← 沒 await:cup 是 Promise<string>(呼叫器)
  // cup.toUpperCase()      // ← 紅字!呼叫器上沒有 toUpperCase
  void cup;
}
// 症狀口訣:印出來看到 "Promise { ... }" = 你忘了 await。

// ---- 4. async 裡的錯誤:try/catch 照常用 ----
// await 的東西如果爆了(reject),就像丟出例外,catch 接得到。
class KitchenError extends Error {}

async function safeBreakfast(): Promise<string> {
  try {
    return await breakfast();
  } catch (err) {
    if (!(err instanceof KitchenError)) throw err; // 不認識的錯照樣往上丟
    return "cereal"; // 認識的錯 → 備案
  }
}

// ---- 5. 連續 await(序列)vs Promise.all(平行)----
// 序列:一件做完才做下一件。三杯咖啡 = 3 倍時間。
async function sequential(): Promise<string[]> {
  const a = await makeCoffee();
  const b = await makeCoffee();
  return [a, b];
}
// 平行:一次全下單,等全部做好。三杯咖啡 ≈ 1 杯的時間。
// Promise.all 吃「一籃呼叫器」,回「一籃結果」(順序跟下單順序一致)。
async function parallel(): Promise<string[]> {
  const orders = [makeCoffee(), makeCoffee()]; // 先全部開跑(注意:沒 await)
  return await Promise.all(orders);
}
// 什麼時候用哪個?
//   後面那步「需要」前面的結果 → 只能序列(先問 nextId 才知道要抓幾筆)
//   彼此獨立 → 平行(拿到 id 清單後,N 筆詳情一起抓)

// ---- 6. 迴圈裡 await:合法且常用(就是序列)----
async function manyCups(n: number): Promise<number> {
  let done = 0;
  for (let i = 0; i < n; i++) {
    await makeCoffee(); // 一杯等完再下一杯
    done++;
  }
  return done;
}

export { breakfast, manyCups, parallel, safeBreakfast, sequential, wrong };
