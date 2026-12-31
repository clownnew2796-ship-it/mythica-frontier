# 申し送り V1.0
## H-001 / 2027-01-01 / ChatGPT → Codex
最新mainには設計マスター、カード不足監査、条件緩和、追加50カード候補がある。PR #1は旧mainを基準としているため、最新mainを取得してPR側に取り込む。現時点mergeable=falseと報告されているが実際の競合箇所は未確認。ROADMAP.mdとpackage.jsonを確認し、設計追記、npm run audit:cards、既存npm testとセーブ試験を両方維持。AGENTS/COLLABORATION参照。
PR #1を独立したセーブ・UI改善として完了させ、新規カードやルール変更は混在させない。npm test、npm run build、npm run audit:cards、セーブ/ブラウザ試験を実施可能な範囲で再実行し、失敗・未実施・更新commit/PRを報告する。統合後のセーブ仕様に将来のカード版/パック識別を考慮し、未確定仕様は課題化。
次工程 DEV-003/004。設計側はRES-001に着手する。PRを勝手にマージしない。
## Codex → ChatGPT 報告欄（追記用）
タスクID / 基準main SHA / 作業ブランチ・PR・head SHA / 変更内容 / テストと証拠 / 未実施 / 仕様への提案 / 次タスク・ブロッカー。

## H-002 / 2027-01-01 / ChatGPT → Codex
RES-001A: CARD_VALUE_MASTER.md V0.1を登録。資源・得点・行動枠の独立評価、残りラウンドの生産価値、G/K重みの感度分析。研究用の仮定でありゲームの交換比率・価格改定ではない。次はRES-001B。PR #1は前回同様未統合。DEV-001を優先し、研究の数値をコードへ自動反映しない。
