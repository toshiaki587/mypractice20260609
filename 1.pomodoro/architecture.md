# ポモドーロタイマーWebアプリケーション - アーキテクチャ設計書

## 概要

このドキュメントは、FlaskとHTML/CSS/JavaScriptを使用して開発するポモドーロタイマーWebアプリケーションの設計思想とアーキテクチャを定義しています。

**重要な設計原則**：
- **テスト可能性の高さ**：ユニットテストが容易な構造
- **関心の分離**：ビジネスロジックとUI/インフラの分離
- **拡張性**：機能追加・変更が容易な設計

---

## プロジェクト構成

```
1.pomodoro/
├── app.py                      # Flaskアプリケーションのエントリーポイント
├── config.py                   # 設定管理
├── requirements.txt            # Python依存パッケージ
├── src/                        # ビジネスロジック層
│   ├── __init__.py
│   ├── timer.py               # タイマーコアロジック
│   ├── session.py             # セッション管理
│   ├── storage.py             # データ永続化（抽象化）
│   └── validators.py          # バリデーション
├── tests/                      # テストコード
│   ├── __init__.py
│   ├── conftest.py            # pytest共通設定・フィクスチャ
│   ├── test_timer.py
│   ├── test_session.py
│   ├── test_storage.py
│   ├── test_validators.py
│   └── fixtures/              # テストデータ
├── static/                     # フロントエンドリソース
│   ├── css/
│   │   └── style.css          # UIスタイル
│   └── js/
│       ├── api.js             # バックエンドAPI通信
│       ├── timer.js           # タイマーUI表示ロジック
│       ├── ui.js              # UI操作・イベントハンドリング
│       └── __tests__/         # JavaScriptテスト（Jest/Vitest）
├── templates/
│   └── index.html             # メインページテンプレート
└── .gitignore
```

---

## レイヤー設計

### 1. **バックエンド（Flask）**

#### 1.1 ビジネスロジック層（`src/`）

**目的**：フレームワークに依存しない純粋なロジック実装

##### `src/timer.py` - タイマーコアロジック
```python
class PomodoroTimer:
    """
    ポモドーロタイマーの中核ロジック
    - 外部依存性ゼロ
    - 純粋な計算とステート管理
    """
    def __init__(self, work_duration=25*60, break_duration=5*60):
        self.work_duration = work_duration
        self.break_duration = break_duration
        self.elapsed = 0
        self.state = "idle"  # idle, working, breaking, paused
    
    def start(self):
        """タイマー開始"""
        self.state = "working"
    
    def tick(self):
        """1秒経過（テスト可能な純粋メソッド）"""
        if self.state == "idle":
            return {"status": "idle"}
        
        self.elapsed += 1
        # フェーズ終了判定
        if self.is_phase_complete():
            return {"status": "completed", "phase": self.get_current_phase()}
        
        return {"status": "running", "remaining": self.get_remaining_time()}
    
    def pause(self):
        """一時停止"""
        self.state = "paused"
    
    def reset(self):
        """リセット"""
        self.elapsed = 0
        self.state = "idle"
```

**特徴**：
- 副作用がない（純粋関数指向）
- タイムアウト機能なし（外部からのコール管理）
- テストに必要なすべてのメソッドを提供

##### `src/session.py` - セッション管理
```python
class SessionManager:
    """
    ユーザーのセッション情報を管理
    依存性の注入でテスト可能
    """
    def __init__(self, storage=None, timer_class=None):
        self.storage = storage or MemoryStorage()
        self.timer_class = timer_class or PomodoroTimer
        self.current_session = None
    
    def create_session(self, user_id):
        """新規セッション作成"""
        session = {
            "user_id": user_id,
            "created_at": datetime.now(),
            "timer": self.timer_class(),
            "completed_pomodoros": 0
        }
        self.current_session = session
        return session
    
    def save_completed_pomodoro(self):
        """完了したポモドーロを記録"""
        if self.current_session:
            self.current_session["completed_pomodoros"] += 1
            self.storage.save(self.current_session)
```

**特徴**：
- DI（依存性の注入）でストレージとタイマーをテスト時に置き換え可能
- 疎結合な設計

##### `src/storage.py` - データ永続化（抽象化）
```python
from abc import ABC, abstractmethod

class StorageInterface(ABC):
    """ストレージの抽象インターフェース"""
    
    @abstractmethod
    def save(self, key, data):
        """データを保存"""
        pass
    
    @abstractmethod
    def load(self, key):
        """データを読み込み"""
        pass
    
    @abstractmethod
    def delete(self, key):
        """データを削除"""
        pass


class MemoryStorage(StorageInterface):
    """テスト用・開発用インメモリストレージ"""
    def __init__(self):
        self.data = {}
    
    def save(self, key, data):
        self.data[key] = data
    
    def load(self, key):
        return self.data.get(key)
    
    def delete(self, key):
        if key in self.data:
            del self.data[key]


class FileStorage(StorageInterface):
    """本番用ファイルベースストレージ"""
    def save(self, key, data):
        # JSON形式でファイルに保存
        pass
    
    def load(self, key):
        # ファイルからJSONを読み込み
        pass
    
    def delete(self, key):
        # ファイルを削除
        pass
```

**特徴**：
- インターフェース定義により、複数の実装を切り替え可能
- テスト時はMemoryStorage、本番ではFileStorageを使用

##### `src/validators.py` - バリデーション
```python
class ValidationError(Exception):
    """バリデーション失敗時の例外"""
    pass

def validate_duration(duration):
    """時間の妥当性を検証"""
    if not isinstance(duration, int) or duration <= 0:
        raise ValidationError("Duration must be positive integer")
    if duration > 3600:  # 1時間以上は不可
        raise ValidationError("Duration must be less than 1 hour")
    return duration

def validate_user_id(user_id):
    """ユーザーIDの妥当性を検証"""
    if not isinstance(user_id, str) or len(user_id) == 0:
        raise ValidationError("Invalid user_id")
    return user_id
```

**特徴**：
- 明示的な例外定義
- 入力値チェックを集約

#### 1.2 API層（`app.py`）

```python
from flask import Flask, jsonify, request
from src.timer import PomodoroTimer
from src.session import SessionManager
from src.storage import FileStorage
from config import Config

app = Flask(__name__)
app.config.from_object(Config)

# 依存性の注入
storage = FileStorage()
session_manager = SessionManager(storage=storage)

@app.route('/api/session/create', methods=['POST'])
def create_session():
    """セッション作成API"""
    user_id = request.json.get('user_id')
    try:
        session = session_manager.create_session(user_id)
        return jsonify({"status": "success", "session_id": session['user_id']})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 400

@app.route('/api/timer/start', methods=['POST'])
def start_timer():
    """タイマー開始API"""
    try:
        session_manager.current_session['timer'].start()
        return jsonify({"status": "success"})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 400

@app.route('/api/timer/tick', methods=['GET'])
def timer_tick():
    """タイマー進行API"""
    result = session_manager.current_session['timer'].tick()
    return jsonify(result)
```

**特徴**：
- ビジネスロジックはsrc/に分離
- APIレイヤーは薄く、呼び出しと応答変換のみ
- エラーハンドリングはHTTPステータスコードで明示

#### 1.3 設定管理（`config.py`）

```python
class Config:
    """本番環境の設定"""
    WORK_DURATION = 25 * 60        # 25分
    BREAK_DURATION = 5 * 60        # 5分
    LONG_BREAK_DURATION = 15 * 60  # 15分
    MAX_SESSIONS_PER_DAY = 8
    STORAGE_TYPE = "file"

class DevelopmentConfig(Config):
    """開発環境の設定"""
    DEBUG = True
    STORAGE_TYPE = "memory"

class TestConfig(Config):
    """テスト環境の設定"""
    WORK_DURATION = 1              # 高速テスト用に1秒に短縮
    BREAK_DURATION = 1
    STORAGE_TYPE = "memory"
    TESTING = True
```

**特徴**：
- 環境ごとの設定を一元管理
- テスト環境では短い時間設定で高速テスト実現

---

### 2. **フロントエンド（HTML/CSS/JavaScript）**

#### 2.1 構造設計

##### `templates/index.html`
- レスポンシブレイアウト
- アクセシビリティ対応（ARIA属性）

##### `static/css/style.css`
- UIコンポーネントのスタイル定義
- ダークモード対応
- アニメーション

#### 2.2 JavaScript モジュール設計

##### `static/js/api.js` - API通信層
```javascript
class PomodoroAPI {
    static async createSession(userId) {
        const response = await fetch('/api/session/create', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: userId })
        });
        return response.json();
    }
    
    static async startTimer() {
        const response = await fetch('/api/timer/start', { method: 'POST' });
        return response.json();
    }
}
```

**特徴**：
- API呼び出しを一元化
- Promise/async-await対応

##### `static/js/timer.js` - UI表示ロジック
```javascript
class TimerDisplay {
    constructor(elementId) {
        this.element = document.getElementById(elementId);
    }
    
    update(seconds) {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        this.element.textContent = 
            `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
}
```

**特徴**：
- DOM操作を独立したクラスに集約
- テスト可能な構造

##### `static/js/ui.js` - イベントハンドリング
```javascript
class UIController {
    constructor() {
        this.api = new PomodoroAPI();
        this.display = new TimerDisplay('timer-display');
        this.attachEventListeners();
    }
    
    attachEventListeners() {
        document.getElementById('btn-start').addEventListener('click', 
            () => this.handleStart());
    }
    
    async handleStart() {
        const result = await this.api.startTimer();
        if (result.status === 'success') {
            this.updateDisplay();
        }
    }
}
```

**特徴**：
- イベントリスニングの管理
- APIと表示の連携

---

## テスト戦略

### 3.1 バックエンドテスト（pytest）

```bash
# ユニットテスト実行
pytest tests/ -v

# カバレッジ計測
pytest tests/ --cov=src/ --cov-report=html
```

**テスト対象**：
- `test_timer.py` - タイマーロジックの全パターン
- `test_session.py` - セッション管理
- `test_storage.py` - ストレージの抽象化実装
- `test_validators.py` - バリデーション

**テストの例**：
```python
# tests/test_timer.py
import pytest
from src.timer import PomodoroTimer

@pytest.fixture
def timer():
    return PomodoroTimer(work_duration=10, break_duration=5)

def test_timer_start(timer):
    timer.start()
    assert timer.state == "working"

def test_timer_completion(timer):
    timer.start()
    for _ in range(10):
        timer.tick()
    result = timer.tick()
    assert result["status"] == "completed"
```

### 3.2 フロントエンドテスト（Jest/Vitest）

```javascript
// static/js/__tests__/timer.test.js
describe('TimerDisplay', () => {
    test('should format time correctly', () => {
        const display = new TimerDisplay('test-element');
        display.update(125);  // 2分5秒
        expect(display.element.textContent).toBe('02:05');
    });
});
```

---

## 依存性管理

### 3.1 Python 依存パッケージ

```
# requirements.txt
Flask==2.3.0
pytest==7.4.0
pytest-cov==4.1.0
pytest-mock==3.11.1
```

### 3.2 JavaScript 依存パッケージ（オプション）

フロントエンドは最初はバニラJavaScriptで実装し、必要に応じて以下を追加：
- Jest（テスト）
- Webpack（バンドリング）
- Babel（トランスパイル）

---

## 設計原則のまとめ

| 原則 | 実装方法 | 利点 |
|------|--------|------|
| **単一責任** | 各クラス/モジュール = 1つの責務 | 変更の影響が局限化される |
| **依存性の注入** | `__init__`で外部オブジェクトを受け取る | テスト時にモック対象を替えられる |
| **インターフェース定義** | ABC（抽象基底クラス）で契約定義 | 複数実装の切り替えが容易 |
| **設定の外部化** | Configクラスで環境別設定 | デプロイ時の変更が容易 |
| **例外の明示化** | カスタム例外クラスの定義 | エラーハンドリングが明確 |
| **副作用の最小化** | 純粋関数指向 | テストのしやすさが向上 |

---

## 開発フロー

1. **ビジネスロジック開発** → `src/`に実装 → `tests/`でテスト
2. **API実装** → `app.py`でエンドポイント定義
3. **フロントエンド実装** → `static/`でUI/イベント処理
4. **統合テスト** → E2E テストで全体動作確認
5. **デプロイ** → 本番環境での動作確認

---

## 今後の拡張ポイント

- **データベース対応** → FileStorageからDBStorageへの置き換え
- **ユーザー認証** → セッション管理とログイン機能
- **統計情報** → 完了ポモドーロ数の集計・グラフ表示
- **通知機能** → デスクトップ通知・音声通知
- **マルチプレイ** → WebSocketでリアルタイム同期
- **CI/CD** → GitHub Actions での自動テスト・デプロイ

