# TS Live-Coding 肌肉訓練營 — 7 天 × 4hr

> 目標:面試 live coding 不卡語法。每天固定節奏:
> **1hr 讀範本(附註解)→ 2hr 做題(vitest 綠了才算過)→ 1hr 口說(對著空氣把自己的解法講一遍)**
> 規則:題目不准看答案先寫;卡超過 15 分鐘才看提示;寫完必跑測試。

## 怎麼跑

```bash
cd D:\web3-projects\ts-drills
pnpm install          # 第一次
pnpm test day1        # 只跑 day1 的測試(watch 模式,存檔自動重跑)
```

每題是 `drills/dayN/` 裡的一個函式 stub,對應的 `.test.ts` 已寫好。
**你的工作:把 stub 填到測試全綠。** 測試就是題目說明書。

---

## Day 1 — 陣列與字串(面試出現率最高)

主題:`map / filter / reduce / find / sort / slice`、樣板字串、解構、spread。
題目:12 題(`drills/day1/`),全部用 FlipSide 的資料形狀出題,寫起來有感。
口說作業:挑 3 題,用英文講「what it does + why this method」各 30 秒。

## Day 2 — TypeScript 型別

主題:`interface` vs `type`、union / literal type、optional `?`、
`Record<K,V>`、函式簽名、型別收窄(narrowing)、`as const`、泛型初步 `<T>`。
練法:把 Day 1 你寫的解答**全部補上嚴格型別**(tsconfig 已開 strict),
再做 8 題純型別題(給 JS 叫你補型別、給錯誤型別叫你修)。
口說作業:「interface 和 type 差在哪」講 60 秒。

## Day 3 — async(web3 前端的日常)

主題:Promise 心智模型、`async/await`、`try/catch`、
`Promise.all`(平行)vs 逐個 await(序列)、timeout、重試。
題目:10 題,含「模擬 RPC 讀鏈」:先拿 nextId 再平行抓 N 筆(你在 engine.ts 看過的套路)。
口說作業:「Promise.all 和連續 await 差在哪、什麼時候用哪個」60 秒。

## Day 4 — 資料結構實戰 + bigint

主題:`Map / Set`、groupBy、去重、排序含平手、**bigint**(wei↔ETH 手寫
formatEther / parseEther 簡化版)、日期與倒數格式化。
題目:10 題。bigint 是 web3 面試特色題,別人不會你會。
口說作業:「為什麼鏈上金額要用 bigint 不能用 number」60 秒。

## Day 5 — React hooks 手寫

主題:`useState / useEffect / useMemo / useCallback` 的正確型別與依賴陣列、
受控 input、列表渲染 key、抽自訂 hook。
練法:不開瀏覽器,用 @testing-library 的測試驗(已配好);
最後一題:把 FlipSide 的 countdown 邏輯抽成 `useCountdown(endTime)` 自訂 hook。
口說作業:「useEffect 依賴陣列漏寫會發生什麼」60 秒。

## Day 6 — 計時模擬戰

規則:每題**開計時器 30 分鐘**,超時算掛(面試就是這個壓力)。
6 題綜合:從空白檔案重寫 `uiStatusOf`、lobby 篩選排序、
groupBy 泛型版、async 重試含退避、mini 狀態機、debounce。
口說作業:每題寫完立刻用中文講解法,錄音聽一次。

## Day 7 — 總驗收(找我)

開 session 說「ts-drills 總驗收」:我出 3 題新題現場考(計時),
加英文口說 2 題(self-intro + walk me through FlipSide)。
我給判定:能投 / 哪裡再補。

---

## 每天開始前

跑 `pnpm test dayN-1` 確認昨天的還是全綠(退化=沒真的會)。
卡題想看提示:每題檔案底部有 `HINT`(被註解包著,想看再打開)。
