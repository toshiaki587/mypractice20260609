# ポモドーロタイマーアプリケーション - 段階的実装計画

## 📋 概要

このドキュメントは、アーキテクチャと機能一覧を踏まえた、段階的で実装可能な計画です。  
各ステップは **独立したマイルストーン** として設計され、段階ごとに動作確認・テストができます。

**実装期間目安**：約4-6週間（Phase 1-4）  
**バージョン** v1.0対象：MVP + データ管理（Phase 1-2）

---

## 🎯 全体戦略

```
Phase 1: 基礎構築 (MVP)
    ├─ ステップ 1-1: 開発環境セットアップ & 基本プロジェクト構造
    ├─ ステップ 1-2: タイマーロジックコア実装
    ├─ ステップ 1-3: バックエンドAPI基本実装
    ├─ ステップ 1-4: フロントエンドUI基本実装
    └─ ステップ 1-5: 基本テスト実装

Phase 2: データ管理と機能拡張
    ├─ ステップ 2-1: セッション管理の完全実装
    ├─ ステップ 2-2: ストレージレイヤー実装
    ├─ ステップ 2-3: 今日の統計機能追加
    ├─ ステップ 2-4: UI/UXの完成度向上
    └─ ステップ 2-5: 統合テスト

Phase 3: 拡張機能 (オプション)
    ├─ ステップ 3-1: 設定カスタマイズ機能
    ├─ ステップ 3-2: 通知機能（ブラウザ + 音声）
    └─ ステップ 3-3: テーマ切り替え機能

Phase 4: 最適化・デプロイ準備 (オプション)
    ├─ ステップ 4-1: パフォーマンス最適化
    ├─ ステップ 4-2: エラーハンドリング強化
    └─ ステップ 4-3: デプロイメント準備
```

---

# Phase 1: 基礎構築 (MVP) ⭐

**目標**：画像に示されたUIデザインの実装と、コア機能の完成  
**期間目安**：1-2週間  
**達成基準**：タイマー開始→実行→フェーズ切り替え→統計表示が全て動作

---

## ステップ 1-1: 開発環境セットアップ & プロジェクト構造

### 📝 タスク

#### 1-1-1: プロジェクト構造の構築
- [ ] `requirements.txt` 作成（Flask, pytest, その他）
- [ ] ディレクトリ構造の作成（`src/`, `static/`, `templates/`, `tests/`）
- [ ] `config.py` の基本実装（各フェーズの時間設定）
- [ ] `app.py` の基本スケルトン作成

#### 1-1-2: 開発環境の準備
- [ ] 仮想環境の作成と有効化
- [ ] 依存パッケージのインストール
- [ ] pytest 初期設定（`conftest.py`）
- [ ] `.gitignore` の設定

#### 1-1-3: 基本テンプレートの作成
- [ ] `templates/index.html` の骨組み作成
- [ ] `static/css/style.css` の基本スタイル
- [ ] `static/js/api.js`, `timer.js`, `ui.js` の空ファイル作成

### 📊 成果物

```
1.pomodoro/
├── requirements.txt
├── config.py
├── app.py
├── src/__init__.py
├── tests/__init__.py, conftest.py
├── static/css/style.css
├── static/js/api.js, timer.js, ui.js
└── templates/index.html
```

### ✅ 検証方法

```bash
# 動作確認
$ python app.py
# → http://localhost:5000 にアクセス → ブランク画面が表示される
```

---

## ステップ 1-2: タイマーロジックコア実装

### 📝 タスク

#### 1-2-1: `src/timer.py` の実装（タイマーロジック）
- [ ] `PomodoroTimer` クラスの実装
  - 初期化：work_duration, break_duration, long_break_duration
  - 状態管理：idle, working, breaking (short), breaking (long), paused, completed
  - **メソッド**：
    - `start()` - タイマー開始（状態を working に）
    - `tick()` - 1秒経過（テスト用・時間計測なし）
    - `pause()` - タイマー一時停止
    - `resume()` - 再開
    - `reset()` - リセット
    - `get_remaining_time()` - 残り時間（秒）を返す
    - `get_elapsed_time()` - 経過時間（秒）を返す
    - `get_current_phase()` - 現在のフェーズを返す（"work", "short_break", "long_break"）
    - `is_phase_complete()` - フェーズ完了判定
    - `get_progress_percentage()` - プログレス（0-100）

#### 1-2-2: `src/validators.py` の実装
- [ ] 時間値のバリデーション（正の整数か、範囲チェック）
- [ ] ユーザーID のバリデーション

#### 1-2-3: テストコード（`tests/test_timer.py`）の実装
- [ ] タイマー初期化テスト
- [ ] `tick()` メソッドのテスト（フェーズ完了判定含む）
- [ ] `pause()`, `resume()` テスト
- [ ] `reset()` テスト
- [ ] フェーズ自動切り替えテスト（4回目以降は長休憩）
- [ ] 状態遷移テスト

### 📊 成果物

```python
# src/timer.py の構成
PomodoroTimer
├── __init__(work_duration, break_duration, long_break_duration)
├── start() → None
├── tick() → dict {"status": str, "remaining": int, ...}
├── pause() → None
├── resume() → None
├── reset() → None
├── get_remaining_time() → int
├── get_current_phase() → str
├── is_phase_complete() → bool
└── get_progress_percentage() → int
```

### ✅ 検証方法

```bash
$ pytest tests/test_timer.py -v
# すべてのテストが PASS する状態を目指す
```

---

## ステップ 1-3: バックエンドAPI基本実装

### 📝 タスク

#### 1-3-1: Flask アプリケーション基本設定（`app.py`）
- [ ] Flask アプリの初期化
- [ ] CORS 対応（フロントエンド通信用）
- [ ] エラーハンドリング基本設定

#### 1-3-2: セッション管理の基本実装（`src/session.py`）
- [ ] `Session` クラス：セッション情報を保持
  - `user_id`, `created_at`, `timer`, `completed_pomodoros`, `total_work_time`
- [ ] `SessionManager` クラス：
  - `create_session(user_id)` - 新規セッション作成
  - `get_session(session_id)` - セッション取得
  - `update_session(session_id, data)` - セッション更新

#### 1-3-3: ストレージ基本実装（`src/storage.py`）
- [ ] `StorageInterface` (抽象)
- [ ] `MemoryStorage` 実装（開発用・テスト用）
- [ ] 主要メソッド：`save()`, `load()`, `delete()`

#### 1-3-4: API エンドポイント実装
- [ ] `POST /api/session/create` - セッション作成
  - **入力**：`{ "user_id": "user123" }`
  - **出力**：`{ "session_id": "...", "user_id": "...", "created_at": "..." }`

- [ ] `GET /api/session/<session_id>` - セッション情報取得
  - **出力**：`{ "session_id": "...", "timer": {...}, "completed_pomodoros": 0, ... }`

- [ ] `POST /api/timer/start` - タイマー開始
  - **入力**：`{ "session_id": "..." }`
  - **出力**：`{ "status": "started", "remaining": 1500, ... }`

- [ ] `POST /api/timer/pause` - タイマー一時停止
  - **入力**：`{ "session_id": "..." }`
  - **出力**：`{ "status": "paused", "remaining": 1200, ... }`

- [ ] `POST /api/timer/resume` - タイマー再開
  - **入力**：`{ "session_id": "..." }`
  - **出力**：`{ "status": "running", "remaining": 1200, ... }`

- [ ] `POST /api/timer/reset` - タイマーリセット
  - **入力**：`{ "session_id": "..." }`
  - **出力**：`{ "status": "reset", "remaining": 1500, ... }`

- [ ] `GET /api/timer/status` - 現在のタイマー状態取得
  - **出力**：`{ "remaining": 1200, "phase": "work", "progress": 20, ... }`

#### 1-3-5: テスト（`tests/test_session.py`, `tests/test_storage.py`）
- [ ] セッション作成・取得テスト
- [ ] ストレージ保存・読み込み・削除テスト

### 📊 成果物

API テスト用 `curl` コマンド例

```bash
# セッション作成
curl -X POST http://localhost:5000/api/session/create \
  -H "Content-Type: application/json" \
  -d '{"user_id": "user123"}'

# タイマー開始
curl -X POST http://localhost:5000/api/timer/start \
  -H "Content-Type: application/json" \
  -d '{"session_id": "SESSION_ID"}'

# タイマー状態確認
curl http://localhost:5000/api/timer/status?session_id=SESSION_ID
```

### ✅ 検証方法

```bash
$ pytest tests/ -v
$ python app.py
$ curl で各エンドポイントをテスト
```

---

## ステップ 1-4: フロントエンドUI基本実装

### 📝 タスク

#### 1-4-1: HTML テンプレート（`templates/index.html`）
**画像のUIを参考に**

```html
構成：
- ヘッダー：「ポモドーロタイマー」
- メインエリア：
  ├─ フェーズ表示：「作業中」
  ├─ タイマー表示（サーキュラープログレスバー）
  │  └─ MM:SS 形式
  ├─ 操作ボタン：開始 / 一時停止 / リセット
  └─ 進捗情報エリア：
     ├─ 本日の完了ポモドーロ数
     ├─ 本日の合計作業時間
```

- [ ] 基本的なHTML構造を作成
- [ ] 各要素に ID/class を付与（JavaScript操作用）

#### 1-4-2: CSS スタイル（`static/css/style.css`）
**画像のデザインを参考に**

- [ ] 全体レイアウト（Flexbox or Grid）
- [ ] 色スキーム：紫系（フェーズ）、白黒（テキスト）
- [ ] フェーズによる背景色分け（赤：作業、緑：休憩）
- [ ] ボタンスタイル
- [ ] サーキュラープログレスバー用CSS
- [ ] レスポンシブ対応（スマートフォン）

#### 1-4-3: JavaScript API通信（`static/js/api.js`）
```javascript
// API通信の抽象化レイヤー
- createSession(userId)
- getSession(sessionId)
- startTimer(sessionId)
- pauseTimer(sessionId)
- resumeTimer(sessionId)
- resetTimer(sessionId)
- getTimerStatus(sessionId)
```

#### 1-4-4: JavaScript タイマー表示ロジック（`static/js/timer.js`）
```javascript
// タイマーUI更新ロジック
- updateTimerDisplay(remaining, total)      // MM:SS表示
- updateProgressBar(percentage)              // プログレスバー更新
- updatePhaseDisplay(phase)                  // フェーズ表示
- updateStats(completed, totalTime)          // 統計表示
- handlePhaseChange(newPhase)                // フェーズ切り替え時の処理
```

#### 1-4-5: JavaScript UI操作・イベント（`static/js/ui.js`）
```javascript
// UI操作とイベントハンドリング
- initializeUI()                   // 初期化
- handleStartButton()              // 開始ボタンクリック
- handlePauseButton()              // 一時停止ボタンクリック
- handleResumeButton()             // 再開ボタンクリック
- handleResetButton()              // リセットボタンクリック
- pollTimerStatus()                // 定期的にサーバーからステータス取得
```

#### 1-4-6: フロントエンド統合テスト（`static/js/__tests__/`）
- [ ] API通信のモック化
- [ ] UI更新ロジックのテスト（Jest/Vitest）

### 📊 成果物

画像に示されたUI：
- ✅ ポモドーロタイマーのタイトル
- ✅ 「作業中」フェーズ表示
- ✅ 25:00 カウントダウン表示
- ✅ サーキュラープログレスバー
- ✅ 「開始」「リセット」ボタン
- ✅ 「今日の進捗」セクション
  - ✅ 完了ポモドーロ数
  - ✅ 合計作業時間

### ✅ 検証方法

```bash
$ python app.py
# http://localhost:5000 にアクセス
# → UIが表示される
# → 「開始」ボタンをクリック → タイマーがカウントダウン開始
# → 「一時停止」「リセット」が動作する
```

---

## ステップ 1-5: 基本テスト実装

### 📝 タスク

#### 1-5-1: ユニットテストの充実
- [ ] `tests/test_timer.py`：タイマーロジックテスト（95%カバレッジ）
- [ ] `tests/test_session.py`：セッション管理テスト
- [ ] `tests/test_storage.py`：ストレージテスト
- [ ] `tests/test_validators.py`：バリデーション テスト

#### 1-5-2: API 統合テスト
- [ ] `tests/test_api.py`：各エンドポイント単体テスト

#### 1-5-3: カバレッジ測定
- [ ] `pytest --cov` でカバレッジを確認（目標：80%以上）

### ✅ 検証方法

```bash
$ pytest tests/ -v --cov=src --cov=app
# Coverage が 80% 以上
```

---

### 📊 Phase 1 完了時の状態

```
✅ 完成済み機能
├─ コア機能：開始、一時停止、再開、リセット
├─ フェーズ管理：作業→短休憩→長休憩の自動切り替え
├─ UI：画像のデザインに基づいたUI表示
├─ API：セッション、タイマー制御の基本エンドポイント
└─ テスト：ユニット・統合テストが実装済み

⏳ 次フェーズへ：
   - セッション履歴の永続化
   - 統計情報の計算・表示
   - より詳細な統計API
```

---

# Phase 2: データ管理と機能拡張

**目標**：セッション履歴、統計機能の完成  
**期間目安**：1-1.5週間  
**達成基準**：日別の統計、複数セッション管理が動作

---

## ステップ 2-1: セッション管理の完全実装

### 📝 タスク

#### 2-1-1: Session モデルの拡張
- [ ] セッションに以下のフィールドを追加：
  ```python
  {
    "session_id": "...",
    "user_id": "...",
    "created_at": "2025-01-01T10:00:00",
    "completed_pomodoros": 4,
    "total_work_time": 100,  # 秒単位
    "total_break_time": 30,
    "completed_at": "2025-01-01T12:00:00",  # 終了時刻
    "interrupted": False
  }
  ```

#### 2-1-2: SessionManager の拡張
- [ ] `complete_session()` - セッション終了・履歴保存
- [ ] `get_session_history(user_id)` - ユーザーの過去セッション一覧
- [ ] `get_today_statistics(user_id)` - 本日の統計

### 📝 タスク

#### 2-2-1: FileStorage 実装（`src/storage.py`）
- [ ] JSON形式でセッション履歴をファイルに保存
  ```
  data/
  ├── user_user123/
  │   ├── 2025-01-01.json  (本日のセッション)
  │   └── 2025-01-02.json  (昨日のセッション)
  ```
- [ ] `save()`, `load()`, `delete()` メソッド実装
- [ ] ファイル操作のエラーハンドリング

#### 2-2-2: ストレージ切り替えメカニズム
- [ ] `config.py` で `STORAGE_TYPE = "file"` / `"memory"` を選択可能に
- [ ] `app.py` で環境に応じて使い分け

### ✅ 検証方法

```bash
$ pytest tests/test_storage.py -v
# FileStorage のテストが全て PASS
$ python app.py
# → セッション終了後、 data/ ディレクトリにJSONが保存される
```

---

## ステップ 2-3: 今日の統計機能追加

### 📝 タスク

#### 2-3-1: 統計計算ロジック（`src/statistics.py`）
```python
class Statistics:
    - get_today_stats(user_id)
      → { "completed": 4, "work_time": 100, "break_time": 30 }
    - get_daily_stats(user_id, date)
    - get_weekly_stats(user_id)  # オプション
```

#### 2-3-2: API エンドポイント追加
- [ ] `GET /api/statistics/today` - 本日の統計
  ```json
  {
    "date": "2025-01-01",
    "completed_pomodoros": 4,
    "total_work_time": 6000,
    "total_break_time": 1800,
    "sessions": [...]
  }
  ```

#### 2-3-3: UI 統計表示の拡張
- [ ] 完了ポモドーロ数表示
- [ ] 合計作業時間表示（HH:MM 形式）
- [ ] ブレークダウン表示（今日のセッション一覧）
- [ ] 過去7日間の簡易グラフ表示（オプション）

#### 2-3-4: テスト
- [ ] `tests/test_statistics.py`：統計計算のテスト

### ✅ 検証方法

```bash
$ pytest tests/test_statistics.py -v
$ curl http://localhost:5000/api/statistics/today?user_id=user123
# → 本日の統計が返される
```

---

## ステップ 2-4: UI/UX の完成度向上

### 📝 タスク

#### 2-4-1: UIの改善
- [ ] ダークモード対応（オプション）
- [ ] アニメーション追加（フェーズ切り替え時の視覚効果）
- [ ] ボタン状態管理の強化（有効/無効切り替え）
- [ ] レスポンシブデザインの調整

#### 2-4-2: ユーザーフィードバック
- [ ] フェーズ完了時のビジュアルフィードバック
- [ ] エラーメッセージの表示
- [ ] ローディング状態の表示

#### 2-4-3: 過去セッション表示
- [ ] 「セッション履歴」セクション追加
- [ ] 日別、セッション別の詳細表示

### ✅ 検証方法

```bash
$ python app.py
# http://localhost:5000 にアクセス
# → 複数回セッション実行
# → 本日の統計が正しく表示される
# → 過去セッション履歴が表示される
```

---

## ステップ 2-5: 統合テスト

### 📝 タスク

#### 2-5-1: 全体統合テスト
- [ ] `tests/test_integration.py`：エンドツーエンドテスト
  - セッション作成 → タイマー実行 → 統計計算 → 表示 の全フロー

#### 2-5-2: E2E テスト（Selenium or Playwright）
- [ ] ブラウザ自動化テスト（オプション）

### ✅ 検証方法

```bash
$ pytest tests/test_integration.py -v
# 全フローが正常に動作
```

---

### 📊 Phase 2 完了時の状態

```
✅ 完成済み機能
├─ セッション履歴の保存・読み込み
├─ 本日の統計表示（完了数、合計時間）
├─ FileStorage による永続化
├─ UI での統計情報表示
└─ 統合テスト

📦 v1.0 リリース対象完了
   (MVP + 基本的なデータ管理)
```

---

# Phase 3: 拡張機能 (オプション)

**目標**：ユーザーカスタマイズと通知機能  
**期間目安**：0.5-1週間  
**対象**：v1.1 以降

---

## ステップ 3-1: 設定カスタマイズ機能

### 📝 タスク

#### 3-1-1: 設定モデル（`src/config.py` 拡張）
```python
class UserConfig:
    - work_duration: int (デフォルト 25分)
    - short_break_duration: int (デフォルト 5分)
    - long_break_duration: int (デフォルト 15分)
    - notifications_enabled: bool
    - theme: str ("light" / "dark")
```

#### 3-1-2: API エンドポイント
- [ ] `GET /api/config` - ユーザー設定取得
- [ ] `PUT /api/config` - ユーザー設定更新

#### 3-1-3: UI 設定画面
- [ ] 各タイマー時間のカスタマイズフォーム
- [ ] テーマ切り替えボタン
- [ ] 通知設定チェックボックス

---

## ステップ 3-2: 通知機能

### 📝 タスク

#### 3-2-1: ブラウザ通知
- [ ] フェーズ完了時にブラウザ通知を表示
- [ ] 通知権限のリクエスト

#### 3-2-2: 音声通知
- [ ] フェーズ完了時にビープ音を再生
- [ ] 音声ファイルの静止画参照

#### 3-2-3: テスト
- [ ] 通知表示のモック化テスト

---

## ステップ 3-3: テーマ切り替え機能

### 📝 タスク

#### 3-3-1: CSS テーマ実装
- [ ] `light.css`, `dark.css` または CSS 変数による実装
- [ ] LocalStorage にテーマ設定を保存

#### 3-3-2: UI テーマ切り替え
- [ ] ヘッダーにテーマ切り替えボタン

---

# Phase 4: 最適化・デプロイ準備 (オプション)

**目標**：本番環境対応、パフォーマンス向上  
**期間目安**：0.5-1週間  
**対象**：v1.1 以降

---

## ステップ 4-1: パフォーマンス最適化

### 📝 タスク

- [ ] JavaScript バンドル化（Webpack or Parcel）
- [ ] CSS ミニファイ
- [ ] API レスポンス時間の計測と最適化
- [ ] データベース（SQLite）への移行検討（大規模ユーザー対応用）

---

## ステップ 4-2: エラーハンドリング強化

### 📝 タスク

- [ ] 例外処理の統一
- [ ] ロギング機能の実装
- [ ] エラーレスポンスの標準化
- [ ] ユーザーフレンドリーなエラーメッセージ

---

## ステップ 4-3: デプロイメント準備

### 📝 タスク

- [ ] `Dockerfile` の作成
- [ ] `docker-compose.yml` の設定
- [ ] 環境変数管理（`.env` ファイル）
- [ ] GitHub Actions による CI/CD の構築
- [ ] README 更新（使用方法、インストール手順）

---

# 🎯 優先度リスト

## 🔴 必須（Phase 1）

| # | ステップ | 説明 | 優先度 |
|---|---------|------|--------|
| 1 | 1-1 | 環境セットアップ | 🔴 High |
| 2 | 1-2 | タイマーロジック実装 | 🔴 High |
| 3 | 1-3 | バックエンド API | 🔴 High |
| 4 | 1-4 | フロントエンド UI | 🔴 High |
| 5 | 1-5 | 基本テスト | 🔴 High |

## 🟠 重要（Phase 2）

| # | ステップ | 説明 | 優先度 |
|---|---------|------|--------|
| 6 | 2-1 | セッション管理完全実装 | 🟠 Medium |
| 7 | 2-2 | ストレージ実装 | 🟠 Medium |
| 8 | 2-3 | 統計機能 | 🟠 Medium |
| 9 | 2-4 | UI 改善 | 🟠 Medium |
| 10 | 2-5 | 統合テスト | 🟠 Medium |

## 🟡 オプション（Phase 3-4）

| # | ステップ | 説明 | 優先度 |
|---|---------|------|--------|
| 11 | 3-1 | 設定機能 | 🟡 Low |
| 12 | 3-2 | 通知機能 | 🟡 Low |
| 13 | 3-3 | テーマ機能 | 🟡 Low |
| 14 | 4-1 | パフォーマンス最適化 | 🟡 Low |
| 15 | 4-2 | エラーハンドリング | 🟡 Low |
| 16 | 4-3 | デプロイ準備 | 🟡 Low |

---

# 📋 チェックリスト

## Phase 1 完了チェック

- [ ] ステップ 1-1 完了：環境セットアップ
- [ ] ステップ 1-2 完了：タイマーロジック + テスト
- [ ] ステップ 1-3 完了：バックエンド API
- [ ] ステップ 1-4 完了：フロントエンド UI
- [ ] ステップ 1-5 完了：テスト実装
- [ ] 全てのユニットテストが PASS
- [ ] API がすべて動作
- [ ] UI が画像に示されたデザインに従っている

## Phase 2 完了チェック

- [ ] ステップ 2-1 完了：セッション管理拡張
- [ ] ステップ 2-2 完了：FileStorage 実装
- [ ] ステップ 2-3 完了：統計機能
- [ ] ステップ 2-4 完了：UI 改善
- [ ] ステップ 2-5 完了：統合テスト
- [ ] セッション履歴が正しく保存・表示される
- [ ] 統計情報が正しく計算される

---

# 🚀 実装開始のコマンド

## Phase 1-1 から開始する場合

```bash
# 1. ディレクトリ構造作成
mkdir -p src tests/fixtures static/css static/js/\__tests__ templates

# 2. 仮想環境作成
python3 -m venv venv
source venv/bin/activate

# 3. requirements.txt 作成（テンプレート）
cat > requirements.txt << 'EOF'
Flask==2.3.0
Flask-CORS==4.0.0
pytest==7.3.0
pytest-cov==4.1.0
python-dotenv==1.0.0
EOF

# 4. パッケージインストール
pip install -r requirements.txt

# 5. config.py 作成
cat > config.py << 'EOF'
# デフォルト時間設定（秒単位）
DEFAULT_WORK_DURATION = 25 * 60      # 25分
DEFAULT_SHORT_BREAK = 5 * 60         # 5分
DEFAULT_LONG_BREAK = 15 * 60         # 15分

STORAGE_TYPE = "memory"              # "memory" or "file"
EOF

# 6. app.py スケルトン作成
cat > app.py << 'EOF'
from flask import Flask, render_template, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route('/')
def index():
    return render_template('index.html')

if __name__ == '__main__':
    app.run(debug=True, port=5000)
EOF

# 7. 起動
python app.py
```

---

# 📚 参考資料

- アーキテクチャ設計書：`architecture.md`
- 機能一覧：`features.md`
- UI デザイン参考画像：提供された画像ファイル

---

# 🤝 開発フロー

各ステップの実装フロー：

```
1. タスク分析
   ↓
2. テスト先行開発（TDD）
   ├─ テストコード作成
   ├─ 実装
   └─ テスト実行
   ↓
3. コード品質確認
   ├─ Linting
   ├─ カバレッジ確認
   └─ レビュー
   ↓
4. 動作確認（ブラウザ / API テスト）
   ↓
5. ドキュメント更新
   ↓
6. 次のステップへ
```

---

**最終更新**：2025-01-01  
**バージョン**：1.0-plan  
**ステータス**：✅ 実装開始可能
