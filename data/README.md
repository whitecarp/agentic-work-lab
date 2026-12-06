# 帳號與營運資料

**繁體中文** · [English](README_EN.md)

**2026-12-06 晚間：** 新增 [2026-12-06 晚間結構化紀錄](production-update-2026-12-06.json) 與更新後的 [公開即時指標快照](metrics/current-metrics.json)（詳見 [2026-12-06 晚間更新報告](../docs/updates/2026-12-06.md)）。先前 2026-12-05、2026-12-04、2026-11-23、2026-11-22、2026-11-21、2026-11-20、2026-11-19、2026-11-18、2026-11-17、2026-11-16、2026-11-15、2026-11-14、2026-11-09、2026-11-08 與 2026-11-03 紀錄分別保留於 [production-update-2026-12-05.json](production-update-2026-12-05.json)、[production-update-2026-12-04.json](production-update-2026-12-04.json)、[production-update-2026-11-23.json](production-update-2026-11-23.json)、[production-update-2026-11-22.json](production-update-2026-11-22.json)、[production-update-2026-11-21.json](production-update-2026-11-21.json)、[production-update-2026-11-20.json](production-update-2026-11-20.json)、[production-update-2026-11-19.json](production-update-2026-11-19.json)、[production-update-2026-11-18.json](production-update-2026-11-18.json)、[production-update-2026-11-17.json](production-update-2026-11-17.json)、[production-update-2026-11-16.json](production-update-2026-11-16.json)、[production-update-2026-11-15.json](production-update-2026-11-15.json)、[production-update-2026-11-14.json](production-update-2026-11-14.json)、[production-update-2026-11-09.json](production-update-2026-11-09.json)、[production-update-2026-11-08.json](production-update-2026-11-08.json) 與 [production-update-2026-11-03.json](production-update-2026-11-03.json)。下方 2026-10-28 歷史快照保持原口徑與日期。

帳號：[穿睡衣的小白白 · UID 10706217](https://space.bilibili.com/10706217)

## 覆蓋範圍

本次取得公開投稿列表 **46** 筆、創作中心稿件 **55** 筆（兩頁），其中歷史人類主導作品 **45** 筆、目前 AI 系列 **10** 筆。兩個列表的可見範圍不同，分別保存，不為湊齊數字而合併或刪除。

| 資料 | 內容 |
| --- | --- |
| [公開列表 CSV](public-video-snapshot.csv) / [JSON](public-video-snapshot.json) | 標題、時間、播放、評論、彈幕 |
| [創作中心 CSV](creator-video-snapshot.csv) / [JSON](creator-video-snapshot.json) | 所有取得的稿件狀態、排期、播放與互動 |
| [歷史人類營運](human-led-history.csv) | 歷史作品逐片數據 |
| [目前 AI 系列](current-ai-series.csv) | 包含已公開與排期待發布 |
| [每週帳號數據](channel-weekly.json) | 播放、訪客、粉絲變動、播放端與昨日前列影片 |
| [過往 AI 數據快照](historical-ai-analytics.json) | 可取得的完播率、平均觀看與互動 |
| [營運事件](operations-events.json) | 69 筆去識別事件欄位 |
| [排程驗證](scheduled-run-evidence.json) | 真正自動觸發與完成的時間 |

新增資料：[第三期首日觀察](episode03-24h-2026-10-28.json)、[晚間製作與發布狀態](production-update-2026-10-28-evening.json)。下午快照保存在 [snapshot archive](snapshots/2026-10-28-afternoon/creator-video-snapshot.json)。

## 解讀方式

- 指標是接口回傳的快照，並非獨立稽核的流量。
- sampled_at 使用 UTC；平台發布與排期時間保留時區。
- publish_time_raw 保留原始欄位，待發布稿件不能把此欄誤認為已公開時間。
- 歷史稿件的「人類主導」是研究分組，不表示完全未使用 AI。
- 過往快照的 file_modified_at 是檔案來源線索，不保證等於精確採樣時刻。
- 每週帳號數據包含舊作與新作，不能全部歸功於 AI 系列。
- 原始標題與平台狀態文字保留原文；其餘說明為繁體中文與英文。
- 缺失值為空或 null，不改成零；未公開影片的零播放保留平台原值。

本資料包不包含觀眾名單、評論正文、私信、登入資訊或原始客戶端日誌。

## 2026-10-29 增量觀察

另行加入[鯨魚娘02 首日數據](whale-log02-24h-2026-10-29.json)及[兩部第六期交付與排期記錄](production-update-2026-10-29-evening.json)。上方全量帳號快照仍保留 2026-10-28 的採樣日期，本次不是全帳號重新盤點。

## 2026-10-30 狀態更新

[本輪記錄](production-update-2026-10-30-evening.json)只新增兩份本機實驗交付與 GPT 第四期公開狀態，未更新全帳號流量或首日指標。上方統計及歷史人類／AI 系列口徑仍為原採樣快照，不併入不同日期的局部紀錄。

## 2026-12-06 晚間增量歸檔與公開指標更新

[本輪結構化紀錄](production-update-2026-12-06.json)與[最新即時指標快照](metrics/current-metrics.json)收錄自 `2026-12-05T21:11:57+08:00` 以來在確認無 `run.lock` 後經 `bili.exe` 唯讀介面核驗正式公開（`state == 0`）的 **4 支新成片母帶**（`update-2026-12-06-evening` · `1.57 GiB`：含《GLM 娘 Cos 崩鐵黃泉！》`60fps` 豎版 [`BV1wey6zEEfY`](https://www.bilibili.com/video/BV1wey6zEEfY)、《彈丸論破X：絕望的大模型》EP03（上）中配 4K [`BV13SCTzNE7T`](https://www.bilibili.com/video/BV13SCTzNE7T) 與日配 4K [`BV1DDCTzYEiU`](https://www.bilibili.com/video/BV1DDCTzYEiU)，以及 Kimi 娘歐式石柱《刀馬刀馬》[`BV1Sw14zREzF`](https://www.bilibili.com/video/BV1Sw14zREzF) `Ref2VA 1080p`），累計 **153 個影片版本 · 19.04 GiB（分布於 24 個主要公開 Release）**；同步更新 **95 支追蹤稿件**（`72` 支在線公開 BV 取用 `2026-12-06T21:05:38+08:00` 實測：**`47,812`** 粉絲、空間累計 **`3,623,879` 播放**與 **`249,767` 點讚**，Google Cloud 三片矩陣達 **`45,703` 播放**與 **`5,043` 讚＋藏**，`BV1P1yqzVEdP` 推進至 `12,914` 播放；`23` 支 `state == -50` 稿件保留前期公開快照），並嚴格排除 `10` 件預排未來稿件（`state == -40`）與未發本地專案。不含任何登入憑證、私訊、觀眾名單／得獎者個資或內部錢包／帳戶／訂單細節。

## 2026-12-05 晚間增量歸檔與公開指標更新

[本輪結構化紀錄](production-update-2026-12-05.json)與[最新即時指標快照](metrics/current-metrics.json)收錄自 `2026-12-04T21:17:13+08:00` 以來在確認無 `run.lock` 後經 `bili.exe` 唯讀介面核驗正式公開（`state == 0`）的 **5 支新成片母帶**（`update-2026-12-05-evening` · `2.39 GiB`：含 46,000 粉月暗娘專場抽獎公告 [`BV1WaktzVEhL`](https://www.bilibili.com/video/BV1WaktzVEhL)、《彈丸論破X：絕望的大模型》EP02（下）中配 4K [`BV1ZjkszdE1y`](https://www.bilibili.com/video/BV1ZjkszdE1y) 與日配 4K [`BV13aksz2E8Q`](https://www.bilibili.com/video/BV13aksz2E8Q) 雙軌首播、《Grok 娘 Cos 崩鐵花火！》`60fps` 豎版 [`BV1EYyizaE2W`](https://www.bilibili.com/video/BV1EYyizaE2W) 與雙子娘藍白偶像服《極樂淨土》[`BV1QZ1xztECg`](https://www.bilibili.com/video/BV1QZ1xztECg) `Ref2VA 1080p`），累計 **149 個影片版本 · 17.47 GiB（分布於 23 個主要公開 Release）**；同步更新 **91 支追蹤稿件**（`68` 支在線公開 BV 取用 `2026-12-05T21:11:57+08:00` 實測：**`46,905`** 粉絲、空間累計 **`3,599,495` 播放**與 **`248,463` 點讚**，Google Cloud 三片矩陣達 **`45,625` 播放**與 **`5,038` 讚＋藏**，`BV1P1yqzVEdP` 躍升至 `12,904` 播放；`23` 支 `state == -50` 稿件保留前期公開快照），並嚴格排除 `10` 件預排未來稿件（`state == -40`）與未發本地專案。不含任何登入憑證、私訊、觀眾名單／得獎者個資或內部錢包／帳戶／訂單細節。

## 2026-12-04 雙階段歸檔（補檔 + 21:00 晚間增量）與公開指標更新

[本輪結構化紀錄](production-update-2026-12-04.json)與[最新即時指標快照](metrics/current-metrics.json)完整保留 2026-11-24 至 2026-12-03 凌晨補檔（**23 支** · `update-2026-12-04-catchup`），並於 `2026-12-04T21:00` BJT 晚間增量追加今日在 B站正式公開（`state == 0`）的 **6 支母帶**（`update-2026-12-04-evening` · `2.20 GiB`：含《彈丸論破X》EP01 日配/中配 4K 雙軌首播與日配 9:16 學級裁判高光、《大肥魚 Cos 坎特蕾拉！》、千問娘巫女服《八重搖》，以及 42,000 粉開獎去敏錄屏核驗，零得獎者個資），單日合計 **29 支**、累計 **144 個影片版本 · 15.08 GiB（分布於 22 個主要公開 Release）**；同步更新 **86 支追蹤稿件**（`63` 支在線公開 BV 取用 `2026-12-04T21:17:13+08:00` 實測：**`46,019`** 粉絲、空間累計 **`3,590,527` 播放**與 **`247,083` 點讚**；`23` 支 `state == -50` 稿件保留前期公開快照），並嚴格排除 `9` 件預排未來稿件（`state == -40`）與未發本地專案。不含任何登入憑證、私訊、觀眾名單／得獎者個資或內部錢包／帳戶／訂單細節。

## 2026-11-23 晚間增量歸檔與公開指標更新

[本輪結構化紀錄](production-update-2026-11-23.json)與[最新即時指標快照](metrics/current-metrics.json)收錄截至 `2026-11-23 21:08:31`（UTC+8）在確認無 `run.lock` 後經 `bili.exe` 唯讀介面逐條核驗公開（`state == 0`）的 **5 個新歸檔成片／換源現行母帶**（[`BV1aDyLz8E2s`](https://www.bilibili.com/video/BV1aDyLz8E2s)《40000 粉抽 Codex Pro 100！》搭配公開互動組件與 [`whitecarp/ai-girl-lottery`](https://github.com/whitecarp/ai-girl-lottery) 達 `2,080` 播、[`BV1Njsh6FEBq`](https://www.bilibili.com/video/BV1Njsh6FEBq)《花滑三套娃 v9_Resubmit 純洗指紋換源現行版》（保留 `v6`/`v7`/`v8` 歷史版本，達 `4,125` 播）、[`BV1svygzNEmJ`](https://www.bilibili.com/video/BV1svygzNEmJ)《不透明度 50% / 30%？v3_resubmit 純洗指紋換源現行版》（保留 `v2_resubmit` 歷史版本，達 `1,779` 播）、[`BV1b2ynzqELL`](https://www.bilibili.com/video/BV1b2ynzqELL)《第 13 話後篇 硅基のMúsica》（全季完結篇自待發隊列畢業，達 `704` 播）與 [`BV1xBy5zUEUM`](https://www.bilibili.com/video/BV1xBy5zUEUM)《Grok 娘破漫 Cos 江之島盾子！》（達 `122` 播），累計 **115 個影片版本 · 10.75 GiB**，分布於 **20** 個主要公開 Release）、**59 支追蹤稿件**（含 `36` 支在線公開 BV 即時快照：`39,710` 粉絲、空間累計 **`3,502,015` 播放**與 **`235,897` 點讚**，Google Cloud 三片矩陣達 **`43,814` 播放**與 `4,917` 點讚＋收藏；`23` 支 `state == -50` 稿件含今日 `16:08` 轉私密之 `BV14zyxzmEio` 分別保留 `2026-11-15`、`2026-11-20` 或 `2026-11-22` 快照），並記錄 `BV1GNyVzpEja` 完成社群自荐表 **#27** 提報（達 `3,856` 播）、嚴格排除預排未來變裝短片（`state == -40`）、`BV138yxz9E42`（`state == -50`）與未發本地專案。不含任何登入憑證、私訊、觀眾名單或內部錢包／帳戶／訂單細節。

## 2026-11-22 晚間增量歸檔與公開指標更新

[本輪結構化紀錄](production-update-2026-11-22.json)與[最新即時指標快照](metrics/current-metrics.json)收錄截至 `2026-11-22 21:03:52`（UTC+8）在確認無 `run.lock` 後經 `bili.exe` 唯讀介面逐條核驗公開（`state == 0`）的 **4 個新歸檔成片／換源現行母帶**（[`BV1svygzNEmJ`](https://www.bilibili.com/video/BV1svygzNEmJ)《【大肥魚】不透明度 50% / 30%？滑鼠別再往左拉了！》（`v2_resubmit` 換源現行版，首日達 `1,179` 播）、[`BV1Njsh6FEBq`](https://www.bilibili.com/video/BV1Njsh6FEBq)《花滑三套娃 v8 SafeBadge 換源現行版》（保留 `v6`/`v7` 歷史版本）、[`BV1GNyVzpEja`](https://www.bilibili.com/video/BV1GNyVzpEja)《第 13 話前篇 零雫空》（`2,864` 播，首日含外部／付費推廣協助曝光並已與零投流實驗分列）與 [`BV1ALyuzFErJ`](https://www.bilibili.com/video/BV1ALyuzFErJ)《蘭生幽谷 × Claude 娘》（策略轉向後首支活動向變裝短片，累計 **110 個影片版本 · 9.81 GiB**，分布於 **19** 個主要公開 Release）、**56 支追蹤稿件**（含 `34` 支在線公開 BV 即時快照：`39,537` 粉絲、空間累計 **`3,484,095` 播放**與 **`235,354` 點讚**，Google Cloud 三片矩陣達 **`43,526` 播放**與 `4,905` 點讚＋收藏；`22` 支 `state == -50` 稿件保留 `2026-11-15` 或 `2026-11-20` 快照），並嚴格排除完結篇 `EP13B`、預排未來短片（`state == -40`）、`BV138yxz9E42`（`state == -50`）、未發純代碼短片及已被取代之換源前初版；同時記錄今日 `07:05 BJT` 結束【AI快訊】階段並轉向結合 B站活動之變裝短片路線。不含任何登入憑證、私訊、觀眾名單或內部錢包／帳戶／訂單細節。

## 2026-11-21 晚間增量歸檔與公開指標更新

[本輪結構化紀錄](production-update-2026-11-21.json)與[最新即時指標快照](metrics/current-metrics.json)收錄截至 `2026-11-21 21:04:23`（UTC+8）經 `bili.exe` 唯讀接口（避讓 Round Two `run.lock`）與 B 站公開接口核驗公開（`state == 0`）的 **3 個新歸檔成片版本**（[`BV14zyxzmEio`](https://www.bilibili.com/video/BV14zyxzmEio)《Thinking Machines Lab 開源循環架構 Inkling 2 Mini》（零投流當日達 `1,054` 播）、[`BV1YL4M6EEek/?p=19`](https://www.bilibili.com/video/BV1YL4M6EEek/?p=19)《P19 下班搭子》（`19/19` 完結回，全系列收官無剩餘排期）與 [`BV1pZyazfEQE`](https://www.bilibili.com/video/BV1pZyazfEQE)《第 12 話 SP KiLLToken》（`16:04` CrossCast 上線），累計 **106 個影片版本 · 9.13 GiB**，分布於 **18** 個主要公開 Release）、**53 支追蹤稿件**（含 `31` 支在線公開 BV 即時快照：`39,270` 粉絲、空間累計 **`3,469,063` 播放**與 **`234,663` 點讚**，Google Cloud 三片矩陣達 **`43,245` 播放**與 `4,896` 點讚＋收藏；`22` 支公開接口返回 `code == 62012` 之 `state == -50` 稿件保留 `2026-11-15` 或 `2026-11-20` 快照）、嚴格維持 `BV138yxz9E42`（`state == -50` 僅自己可見）及 `EP13A`/`EP13B`／未發短片／中間檔排除，並記錄今日 `00:04–00:05 BJT` 完成 `BV1kDse6YEPH` 與 `BV1eMsq6fESY` 免費社群流量扶持表提報（累計 **#23–#24**）與 `18:18 BJT` 【AI快訊】階段性暫停。不含任何登入憑證、私訊、觀眾名單或內部錢包／帳戶／訂單細節。

## 2026-11-20 晚間增量歸檔與公開指標更新

[本輪結構化紀錄](production-update-2026-11-20.json)與[最新即時指標快照](metrics/current-metrics.json)收錄截至 `2026-11-20 21:07:13`（UTC+8）經 `bili.exe` 唯讀接口逐條核驗公開（`state == 0`、`published == true`）的 **6 個新歸檔成片版本**（[`BV1Njsh6FEBq`](https://www.bilibili.com/video/BV1Njsh6FEBq)《花滑三套娃 v7 Clean 置換版》、[`BV1kDse6YEPH`](https://www.bilibili.com/video/BV1kDse6YEPH)《臣妾要告發大肥魚私通 v2 含 NG 彩蛋》（當日獲「熱門收錄」，達 `76,553` 播；首發結合推廣並已與零投流組明確分列）、[`BV1ScsB6pE4D`](https://www.bilibili.com/video/BV1ScsB6pE4D)《騰訊 770B 旗艦 Hy4 全量開源》、[`BV1YL4M6EEek/?p=18`](https://www.bilibili.com/video/BV1YL4M6EEek/?p=18)《P18 合格臨時工》、[`BV1eMsq6fESY`](https://www.bilibili.com/video/BV1eMsq6fESY)《第 12 話 強制開源》與 [`BV1GpyWzDEo6`](https://www.bilibili.com/video/BV1GpyWzDEo6)《Grimes 為 DeepSeek 寫同名主打歌》，累計 **103 個影片版本 · 8.54 GiB**，分布於 **17 個主要公開 Release**）、**51 支追蹤稿件**（含 `37` 支在線公開 BV 即時快照：`38,859` 粉絲、空間累計 **`3,368,617` 播放**與 **`233,726` 點讚**，Google Cloud 扶持三片矩陣達 **`43,007` 播放**與 `4,883` 點讚＋收藏；`14` 支僅創作者可見稿件保留 `2026-11-15` 快照）、《大肥魚值班小遊戲》排期推進至 **`P1–P18` 已歸檔**（`P19` 與 `EP12SP`/`EP13A`/`EP13B`、未發快訊工作稿、未審核實驗片與已嵌入母帶之子切片均嚴格維持排除），以及【AI快訊】觸發每日 `2/2` 上限、與 `BV1aVsx6dEWv` / `BV1Jyst6VE55` / `BV1Njsh6FEBq` / `BV1t8s86aEhY` 完成免費社群自荐表提報（累計 `#17–#20`）之紀錄。不含任何登入憑證、私訊、觀眾名單或內部錢包／帳戶／訂單細節。

[返回實驗室首頁](../README.md)


## 2026-11-01 交付與驗證更新

[新增記錄](production-update-2026-11-01.json)包含四個影片附件及版本限定的工程驗證；未新增流量樣本，歷史人工／AI 比較維持原口徑。

## 2026-11-02 製作證據

[新增記錄](production-update-2026-11-02.json)包含第七期與直式切片、歷史排期回執及 CrossCast 分項驗證；未新增流量樣本，不改變先前人類主導／AI系列的統計範圍與採樣日期。

## 2026-11-08 階段性成果與必火實證數據

[新增記錄](production-update-2026-11-08.json)收錄 2026-11-04 至 11-07 歸檔之 17 個公開成片版本（AI Memory Keeper v0.3.0 雙語系列、《阿哈的抓馬小曲》、《AI四姐妹搶麥》、《AiGO!!!!! · 迷途算力》長篇動畫 PV、值班小遊戲結局合集 `BV1YL4M6EEek` `P1–P6`）、已完成待發布／按日排期之原片雜湊（`aigo-epilogue-20261108` 及 `P7–P19`），以及截至 `2026-11-08 00:21` 之 B站必火推廣人群包 A/B/C/D 賽馬與 `h50` 放量（`¥12.74/1k`）實測數據。

## 2026-11-09 公開歸檔與受眾分群對照

[新增記錄](production-update-2026-11-09.json)補齊 `2026-11-09` 上線之 3 個公開母帶（`BV145Ws6VEg2`、`BV1YL4M6EEek?p=8`、`BV121W864EVe`）、第 3–5 話預登記校驗碼，以及 `BV1sQ4E6eEhK` 兩輪等權重 6 小時受眾分群（Audience Cohort）A/B 實驗去敏結果（`L2` 21 位點讚相似受眾包兩輪互動密度皆為全場最優，未披露任何投放金額）。

## 2026-11-14 增補歸檔暨晚間增量與公開指標更新

[本輪結構化紀錄](production-update-2026-11-14.json)與[即時指標快照](metrics/current-metrics.json)收錄截至 `2026-11-14 21:06`（UTC+8）經 B站線上逐條核驗公開（`state == 0`）的 **20 個新歸檔成片版本**（含 `19:20` BJT 補檔 `19` 支與今晚 `20:02:08` BJT 準點公開之 [`BV1mWs56JEFd`](https://www.bilibili.com/video/BV1mWs56JEFd) `news-20261114-gemini-4-hydrogen.mp4`，累計 **75 個影片版本 · 5.26 GiB**，分布於 **11 個主要公開 Release**）、**30 支獨立公開 BV 稿件**的刷新數據（頻道累計 **37,475** 粉絲、**3,268,151** 累計播放、**222,048** 累計點讚；Google Cloud 扶持三片矩陣合計 **39,468** 播放、`4,592` 點讚＋收藏）、《大肥魚值班小遊戲》（`BV1YL4M6EEek`）進度更新（`P1–P12` 已公開並完成歸檔，未到期分P `P13–P19` 與儲備正片 `EP07–EP13B` 僅保留元數據，不提前上傳附件）、`EP06SP`／`EP08`／`EP11`／`EP12SP`／`EP13A`／`EP13B` 之 `30fps` 歌聲對齊紀錄、`tools/publishops-crosscast v0.16.0 alpha` 工具升級，以及零投流「12:00 vs 20:00【AI快訊】上線時段觀察」目前已採集之 `8` 條樣本（含排除遲發基準對比的 `BV1ToWL6XEvo` 及 `7` 條準點樣本）。不含任何登入憑證、私訊、觀眾名單或內部錢包／訂單細節。

## 2026-11-15 晚間增量歸檔與公開指標更新

[本輪結構化紀錄](production-update-2026-11-15.json)與[最新即時指標快照](metrics/current-metrics.json)收錄截至 `2026-11-15 21:11`（UTC+8）經 B站線上逐條核驗公開（`state == 0`）的 **5 個新歸檔成片版本**（[`BV12YsE6fEcU`](https://www.bilibili.com/video/BV12YsE6fEcU)、[`BV1YL4M6EEek/?p=13`](https://www.bilibili.com/video/BV1YL4M6EEek/?p=13)、[`BV1NZsJ6aEgb`](https://www.bilibili.com/video/BV1NZsJ6aEgb)《第 7 話 假面集結》、[`BV1FVsp6FENs`](https://www.bilibili.com/video/BV1FVsp6FENs) 與今晚 `21:00:00` BJT 準點公開的純代碼長片 [`BV1HPsn6tEyN`](https://www.bilibili.com/video/BV1HPsn6tEyN)《把一生畫成 28,946 個格子》，累計 **80 個影片版本 · 5.64 GiB**，分布於 **12 個主要公開 Release**）、**34 支獨立公開 BV 稿件**的刷新數據（頻道累計 **37,654** 粉絲、**3,273,974** 累計播放、**222,620** 累計點讚；Google Cloud 扶持三片矩陣合計 **39,825** 播放、`4,617` 點讚＋收藏）、《大肥魚值班小遊戲》排期推進至 **`P1–P13` 已歸檔**（`P14–P19` 與 `EP08–EP13B` 含 `EP12SP`、審片凍結候選短片、未發快訊均嚴格維持僅元數據或零提前上傳）、`EP13A v2`／`EP13B v3` Pass-3 三層零停格詞鎖定對軸與 14 步純代碼工作流記錄，以及累計 `10` 條樣本的【AI快訊】時段觀察（`1` 條排除基準＋`9` 條準點樣本）。不含任何登入憑證、私訊、觀眾名單或內部錢包／訂單細節。

## 2026-11-16 晚間增量歸檔與公開指標更新

[本輪結構化紀錄](production-update-2026-11-16.json)與[最新即時指標快照](metrics/current-metrics.json)收錄截至 `2026-11-16 21:11`（UTC+8）經 B站公開唯讀介面逐條核驗公開（`code == 0`、`state == 0`）的 **5 個新歸檔成片版本**（[`BV1kQsw6kEx4`](https://www.bilibili.com/video/BV1kQsw6kEx4)、[`BV1YL4M6EEek/?p=14`](https://www.bilibili.com/video/BV1YL4M6EEek/?p=14)、[`BV1GUsc6dE9A`](https://www.bilibili.com/video/BV1GUsc6dE9A)《第 8 話 算力人偶》、[`BV1g5sA6oESL`](https://www.bilibili.com/video/BV1g5sA6oESL) 與今晚 `21:00:00` BJT 準點公開的純代碼科學科普短片 [`BV1Eqsc6PE92`](https://www.bilibili.com/video/BV1Eqsc6PE92)《一光日》，累計 **85 個影片版本 · 6.22 GiB**，分布於 **13 個主要公開 Release**）、**38 支追蹤稿件**（含 `24` 支在線公開 BV 即時快照：`37,815` 粉絲，Google Cloud 扶持三片矩陣達 **`40,822` 播放**與 `4,695` 點讚＋收藏；`14` 支僅創作者可見稿件保留前期快照，全站總播放／點讚欄位留空 `null` 不作推估）、《大肥魚值班小遊戲》排期推進至 **`P1–P14` 已歸檔**（`P15–P19` 與 `EP09–EP13B` 含 `EP12SP`、未公開代碼短片與未發快訊均嚴格維持僅元數據或零提前上傳），以及累計 `12` 條樣本的【AI快訊】時段觀察（`1` 條排除基準＋`11` 條準點樣本）。不含任何登入憑證、私訊、觀眾名單或內部錢包／訂單細節。

## 2026-11-17 晚間增量歸檔與公開指標更新

[本輪結構化紀錄](production-update-2026-11-17.json)與[最新即時指標快照](metrics/current-metrics.json)收錄截至 `2026-11-17 21:11`（UTC+8）經 `bili.exe` 與 B站公開唯讀介面逐條核驗公開（`code == 0`、`state == 0`）的 **3 個新歸檔成片版本**（[`BV1YL4M6EEek/?p=15`](https://www.bilibili.com/video/BV1YL4M6EEek/?p=15)、[`BV1aJsz6FEBv`](https://www.bilibili.com/video/BV1aJsz6FEBv)《第 9 話 摘下面具》與今晚 `21:00:00` BJT 準時公開的純代碼短片 [`BV1gHsz6ZE1c`](https://www.bilibili.com/video/BV1gHsz6ZE1c)《字畫》，累計 **88 個影片版本 · 6.76 GiB**，分布於 **14 個主要公開 Release**）、**40 支追蹤稿件**（含 `26` 支在線公開 BV 即時快照：`37,935` 粉絲、全站累計 **`3,293,232` 播放**與 **`224,068` 點讚**，Google Cloud 扶持三片矩陣達 **`41,866` 播放**與 `4,802` 點讚＋收藏；`14` 支僅創作者可見稿件保留前期快照）、《大肥魚值班小遊戲》排期推進至 **`P1–P15` 已歸檔**（`P16–P19` 與 `EP10–EP13B` 含 `EP12SP`、`EP13B v3r2` 重核定稿指紋、未公開代碼短片與庫存快訊均嚴格維持僅元數據或零提前上傳），以及【AI快訊】取消固定早晚雙更配額改為高價值選題門檻之策略切換紀錄（今日 `0` 支快訊製作或上線，`BV1FVsp6FENs` 與 `EP07`/`EP08` 完成免費社群自荐表提報）。不含任何登入憑證、私訊、觀眾名單或內部錢包／訂單細節。

## 2026-11-19 晚間增量歸檔與公開指標更新

[本輪結構化紀錄](production-update-2026-11-19.json)與[最新即時指標快照](metrics/current-metrics.json)收錄截至 `2026-11-19 21:12`（UTC+8）經 `bili.exe` 唯讀接口逐條核驗公開（`state == 0`、`published == true`）的 **6 個新歸檔成片版本**（[`BV1E6sx6MEfJ`](https://www.bilibili.com/video/BV1E6sx6MEfJ)《Google Genie 4 開放體驗》、[`BV1aVsx6dEWv`](https://www.bilibili.com/video/BV1aVsx6dEWv)《Google 發布 Gemini 4 Neon》、[`BV1YL4M6EEek/?p=17`](https://www.bilibili.com/video/BV1YL4M6EEek/?p=17)《P17 人形幫個小忙》、[`BV1Jyst6VE55`](https://www.bilibili.com/video/BV1Jyst6VE55)《第 11 話 囚愛超算》、[`BV1Njsh6FEBq`](https://www.bilibili.com/video/BV1Njsh6FEBq)《花滑三套娃真人轉繪 v6 無水印淨版》與今晚 `21:02:25` BJT 公開的純代碼 WebGL2 遊戲短片 [`BV1t8s86aEhY`](https://www.bilibili.com/video/BV1t8s86aEhY)《紙飛機》，累計 **97 個影片版本 · 7.82 GiB**，分布於 **16 個主要公開 Release**）、**47 支追蹤稿件**（含 `33` 支在線公開 BV 即時快照：`38,499` 粉絲、全站累計 **`3,351,162` 播放**與 **`226,446` 點讚**，Google Cloud 扶持三片矩陣達 **`42,745` 播放**與 `4,875` 點讚＋收藏；`14` 支僅創作者可見稿件保留 `2026-11-15` 快照）、《大肥魚值班小遊戲》排期推進至 **`P1–P17` 已歸檔**（`P18–P19` 與 `EP12–EP13B` 含 `EP12SP`、未審核實驗片與未公開代碼短片／庫存快訊均嚴格維持僅元數據或零提前上傳），以及【AI快訊】升級 `26` 源官方前哨與 `BV1aVsx6dEWv` 早於官方部落格 `7` 分鐘搶發首日即達 `3,181` 播、及 `BV1gHsz6ZE1c` / `BV19Ms26SEWU` / `BV1uvs16VEKk` 三支稿件完成免費社群自荐表提報（累計 `16` 份）之紀錄。不含任何登入憑證、私訊、觀眾名單或內部錢包／帳戶／訂單細節。

[返回實驗室首頁](../README.md)
