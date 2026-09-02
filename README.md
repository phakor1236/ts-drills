# ts-drills

每日 TypeScript 即時手寫練習 — 一套我自己跑的 7 天訓練營，
目的是把面試手寫程式的語法肌肉練起來。公開學習。

**形式：** 測試套件**就是**規格。每天我把 `drills/dayN/exercises.ts` 的空白填完，
直到兩道關卡都綠燈：

```bash
pnpm install
pnpm test day4      # 關卡 1：行為（vitest，watch 模式）
pnpm typecheck      # 關卡 2：型別（tsc --noEmit，strict）
```

每道練習用的資料形狀都來自我真實的專案
（[FlipSide](https://github.com/phakor1236/flipside) — 鏈上 1v1 價格對決，
以及 [EventScope](https://github.com/phakor1236/eventscope) — 鏈上事件索引器），
所以每一題都對應我實際寫過的程式碼。

| Day | 主題 | 狀態 |
|-----|------|------|
| 1 | 陣列與字串（map/filter/reduce、spread、解構） | ✅ |
| 2 | 型別（interface vs type、union、narrowing、泛型） | ✅ |
| 3 | 非同步（await、try/catch、Promise.all vs 循序、retry） | ✅ |
| 4 | Map / Set / bigint / 日期（含手刻 formatEther） | ✅ |
| 5 | React hooks | — |
| 6 | 限時模擬（每題 30 分鐘） | — |
| 7 | 總驗收（即時手寫 + 英文問答） | — |

每個練習檔案結尾都有註解掉的提示 — 規則是**卡住滿 15 分鐘**才能打開來看。
