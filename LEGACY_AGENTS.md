# Development rules
- Keep the rules engine separate from the UI. Japanese player-facing text.
- No copied artwork, card text, or game-specific assets. Preserve original research theme.
- Preserve five action cards and two resources; changing core rules requires explicit rationale.
- Maintain card ID stability, unique physical cards, resource and hand invariants.
- Run `node test.js` after rules changes. Add targeted regression tests for new effects.
- Do not claim simulated results are human playtests or final balance.
- Rebuild standalone index.html from template.html, engine.js, ui.js after changes.
- Prioritize research loop, meaningful choices, and balanced strategies before adding content.

R15: 変更時は node regression.js, node test.js, node balance.js ./engine 30 を実行。比較用 engine-r14.js は変更しない。HTMLは template.html の ENGINE/UI プレースホルダを最新版で置換する。

R16: `engine-r15.js` は比較基準として保持。通常転用は1行動1枚、最低支払い1。転用済み発見物は archived に隔離し、重複所持・得点化を禁止。手札交換・設計転用で捨てるカードは同一行動中の再取得を禁止。新能力は regression-r16.js と test-r16.js のカード保存則を維持すること。

R17: `engine-r16.js` を比較原本として保持。技術能力は行動開始時の所有スナップショットとラウンド単位のフラグを用いる。通常軽減は最低1、代替支払いは軽減後の2 Gを知識1に置換。無料追加展開は手札・基本価格上限・通常展開1枚以上を条件とし、1行動の通常処理枠とは別に1枚まで。条件無視は技術の不足属性1種類のみ。研究成果条件は維持。`node regression-r17.js`、`node test.js`、`node test-r16.js`、`node test-r17.js` を実行し、HTML再構築後に smoke-r17.py を実行する。

R18: `engine-r17.js` を旧版として保持。技術1種・3種取得で専門化権を各1回、最大2種類、各行動1系統、変更不可。専門化選択は play フェーズのみ、手番・位置不変。通常処理枠不変。報酬は通常展開（無料追加を除く）または対象行動の終了時に付与し、既存の誘発使用済み集合を共有する。運営のみ選択肢の数値を変更。`node regression-r18.js` と既存回帰試験、`node test-r18.js`、`python smoke-r18.py` を実行する。

R18-M1: 共通山札 `decks.main`、市場は `marketOrder` が表示・経過順、`market.person/facility` が種別別ビュー（同一カードの参照）。保存則の集計で両方を加算しない。市場の直接使用は対応行動の強化後に限定。`node test-market.js` を実行。旧版の分岐や5手番制は市場の比較のため保留。
