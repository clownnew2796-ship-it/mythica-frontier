# 開発状況 V1.0
確認日 2027-01-01 JST。以下は確認時点のスナップショット。開始時には最新main/PRを再確認する。
## スマホ行動UI（レビュー対象）
main 8c1f1fb 基準。行動の目的表示とタップでのページ送りを追加。試験範囲は HANDOFF のスマホ行動UIを参照。
## main
基準コミット 11ebce07a0eb16d7d770d6a130abe5fcd6dff40b
R18-M1、50カード、5行動・2資源、固定25手番、ソロ。設計マスター13、条件・不足台帳、50枚候補、集計スクリプトを登録済み。ゲーム本体は初期移行版のまま。セーブ/拡張パック/画像基盤はmain未実装。
## Codex側
PR #1 https://github.com/clownnew2796-ship-it/mythica-frontier/pull/1
状態: open、未統合、確認時mergeable=false。head codex/local-save / 0d51cc2f2645f300cbe0a446d99afc3b768d5071。
目的: 途中セーブ・再開、スマホ操作改善。PR本文による報告: npm test/build成功、100ゲーム2500手番平均55.49点、直接使用73、5シード7段階の復元、Chromium320/390/430px。独立再試験なし、実機・人間試遊なし。
変更10ファイル: README.md、ROADMAP.md、build.js、index.html、package.json、save.js、template.html、test-mobile.py、test-save.js、ui.js。
ROADMAP/package.jsonはmain側でも更新済み。両変更を保持し、main統合前に競合確認・再試験。audit:cardsとセーブ試験を両立。マージは未実施。
## 次の担当
Codex: DEV-001を優先。ChatGPT: RES-001（カード価値評価）を並行。公開試遊URLの動作は未確認。作業中のCodexチャット自体は直接参照できない。

## 研究進捗追記 2027-01-01
RES-001A: CARD_VALUE_MASTER.md V0.1を登録（研究初版、現行コード照合と算術例、実ゲーム比較未実施）。RES-001全体は進行中、次はB。PR #1のhead/未統合/mergeable=falseは再確認済み。

## 研究進捗追記（基礎評価一括反映）
RES-001A〜D: CARD_VALUE_MASTER V0.4（静的上限・算術・仮想確率まで）。E〜Hへ進む。実ゲームの価値校正、価格変更は未実施。COLLABORATIONに一括反映と質問対応規則を追加。PR #1はopenと確認、今回統合しない。

## 研究進捗追記（応用評価一括反映）
RES-001A〜H: CARD_VALUE_MASTER V0.8。無料展開、転用、代替支払、コンボ、タグ供給、時間価値を研究。I〜Jへ。静的検証・算術まで、実ゲーム校正なし。PR #1はopen、今回は統合しない。

## 旧head a14793a 時点（V1.0評価・PR更新）
RES-001A〜Jの研究初版完了、全50枚静的監査A18/B30/C2。実ゲーム校正未実施。PR #1はhead a14793a706965d1a87ce1d1e4e3a51e2e6310f10に更新、base 57c856b、open/mergeable=false/未統合。Codex報告: 保存形式/2、旧/1復元、100ゲーム・5シード全7段階・ビルド・カード監査・Chromium320/390/430px再試験成功。独立QA未実施。共有管理ファイルの両側追記を保持して統合する必要。次はQA-001、RES-002。

## DEV-001 再同期（PR #1 未統合）
main 577b891 と codex/local-save の管理文書を統合。実装 5dda87e を維持。npm test、ビルド、基準JSONとの照合、Chromium 320/390/430px 再試験成功。詳細は HANDOFF H-006。次は独立QAと本人の統合判断。ローカルの制作基盤は本PRに含まない。

## CP-017 同期 / DEV-001（PR #1 未統合）
main fc56602 取込後の a8ff6fc で再試験成功。詳細は HANDOFF H-007。50枚・25手番のソロ版を維持し、250/300種類の比較案は研究資料のみ。QA-001 と本人の判断待ち。

## DEV-001 最終統合準備（PR #1、未統合）
main d25bbc5 同期、027819d で自動試験成功。研究追補 CP-025〜029 を保持。保存失敗時の盤面と既存セーブの保持を含む証拠・未試験範囲・DEV-003 着手条件は HANDOFF H-008。別担当QAと本人判断待ち。

## UI-001（レビュー対象）
個人ボードと5行動を比較試作。Cを仮の初期表示とし採用案は未確定。詳細は UI-001.md。
