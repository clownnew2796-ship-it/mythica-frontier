# タスク管理 V1.0
2027-01-01。ID固定、状態は ready / blocked / in_progress / review / merged / verified。未確認の着手状態を断定しない。仕様案は別に proposed/accepted を管理。
|ID|担当|状態|依存|課題・完了条件|
|---|---|---|---|---|
|DEV-001|Codex|review|PR #1|最新mainと統合可能にする。ROADMAPとpackage両変更保持、save回帰、build、audit。PR更新し報告|
|DEV-002|Codex|ready|なし|Web試遊URLの設定・実動作確認。公開範囲変更は本人判断|
|DEV-003|Codex|blocked|DEV-001|カードデータ分離、既存50枚同等性、固定数除去|
|DEV-004|Codex|blocked|DEV-003|効果レジストリ、パック管理、保存互換、50/100/300/500規模検証|
|DEV-005|Codex|blocked|DEV-004|CARD FACTORY最小版、画像ID/素材管理と欠落時表示|
|DEV-006|Codex|blocked|DEV-003|R18-M2裏面一本化、回帰試験。数値は仕様確定後|
|DEV-007|Codex|blocked|DEV-006|必要強度、条件判定と限定緩和。CONDITION_MASTER準拠|
|RES-001|ChatGPT|merged|なし|CARD_VALUE_MASTER V1.0・50枚静的監査登録済み。実ゲーム校正はQA-002等へ|
|RES-002|ChatGPT|ready|RES-001の成果参照|カード制作手順/監査、バックログ50枚を企画から仕様候補へ|
|RES-003|ChatGPT|ready|なし|画風見本の企画、画像制作仕様と台帳。大量生成は画風確認後|
|RES-004|ChatGPT|ready|なし|属性・種族・職業・戦略別の条件供給監査|
|QA-001|ChatGPT|ready|PR #1更新を確認済み|差分レビューと仕様整合性確認。独立テスト可否を明示|
|QA-002|双方|blocked|DEV-004|規模別・戦略別検証、カード100枚正式試遊への判定|
DEV-001 は main d25bbc5 と再同期しレビュー待ち（HANDOFF H-008）。次に着手: ChatGPT QA-001（独立レビュー）、次いでRES-002。DEV-002は設定権限と本人確認が得られれば並行可。状態は毎回更新。
