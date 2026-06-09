# ポモドーロタイマーアプリケーション - 段階的実装計画

UI仕様に基づく詳細実装計画

---

## 総体方針

- **スプリント方式**：各スプリント = 1週間程度
- **粒度**：各スプリントで実装可能な最小機能単位
- **早期フィードバック**：各スプリント終了後に動作確認
- **テスト駆動開発**：テストコード同時実装
- **UI仕様**：紫色基調、円形プログレスバー、進捗セクション

---

## Sprint 1: プロジェクト基盤整備 + バックエンド基本実装

**目標**：基本的なタイマーロジックの完成とテスト環境の構築

**期間**：1週間

### 1.1 プロジェクト構造構築

```
1.pomodoro/
├── app.py
├── config.py
├── requirements.txt
├── run.py (起動スクリプト)
├── src/
│   ├── __init__.py
│   ├── timer.py
│   ├── session.py
│   ├── storage.py
│   └── validators.py
├── tests/
│   ├── __init__.py
│   ├── conftest.py
│   ├── test_timer.py
│   ├── test_session.py
│   ├── test_storage.py
│   └── test_validators.py
├── static/
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── api.js
│       ├── timer.js
│       ├── ui.js
│       └── app.js
├── templates/
│   └── index.html
└── .gitignore
```

#### タスク

- [ ] ディレクトリ構造の作成
- [ ] `requirements.txt` 作成
  ```
  Flask==2.3.0
  pytest==7.4.0
  pytest-cov==4.1.0
  python-dotenv==1.0.0
  ```
- [ ] `.gitignore` 設定
- [ ] `config.py` 作成（Config, DevelopmentConfig, TestConfig）
- [ ] `conftest.py` 作成（pytest共通フィクスチャ）
- [ ] `run.py` 作成（Flask起動スクリプト）

### 1.2 バックエンド基本実装

#### `src/timer.py` - PomodoroTimer クラス

```python
class PomodoroTimer:
    """ポモドーロタイマーのコアロジック"""
    
    PHASE_WORKING = "working"
    PHASE_SHORT_BREAK = "short_break"
    PHASE_LONG_BREAK = "long_break"
    PHASE_IDLE = "idle"
    PHASE_PAUSED = "paused"
    
    def __init__(self, work_duration=25*60, short_break=5*60, long_break=15*60):
        self.work_duration = work_duration
        self.short_break = short_break
        self.long_break = long_break
        self.elapsed = 0
        self.phase = self.PHASE_IDLE
        self.completed_pomodoros = 0  # 完了ポモドーロ数
    
    def start(self):
        """タイマー開始"""
        if self.phase == self.PHASE_IDLE or self.phase == self.PHASE_PAUSED:
            self.phase = self.PHASE_WORKING
            if self.elapsed == 0:
                self.completed_pomodoros = 0
    
    def pause(self):
        """タイマー一時停止"""
        if self.phase in [self.PHASE_WORKING, self.PHASE_SHORT_BREAK, self.PHASE_LONG_BREAK]:
            self.phase = self.PHASE_PAUSED
    
    def resume(self):
        """タイマー再開"""
        if self.phase == self.PHASE_PAUSED:
            if self.completed_pomodoros < 4 and self.elapsed >= self.short_break:
                self.phase = self.PHASE_SHORT_BREAK
            elif self.completed_pomodoros >= 4:
                self.phase = self.PHASE_LONG_BREAK
            else:
                self.phase = self.PHASE_WORKING
    
    def reset(self):
        """タイマーリセット"""
        self.elapsed = 0
        self.phase = self.PHASE_IDLE
        self.completed_pomodoros = 0
    
    def tick(self):
        """1秒進行"""
        if self.phase == self.PHASE_IDLE or self.phase == self.PHASE_PAUSED:
            return self._get_status()
        
        self.elapsed += 1
        
        # フェーズ完了判定
        if self._is_phase_complete():
            self._advance_phase()
        
        return self._get_status()
    
    def _is_phase_complete(self):
        """フェーズが完了したか判定"""
        if self.phase == self.PHASE_WORKING:
            return self.elapsed >= self.work_duration
        elif self.phase == self.PHASE_SHORT_BREAK:
            return self.elapsed >= self.short_break
        elif self.phase == self.PHASE_LONG_BREAK:
            return self.elapsed >= self.long_break
        return False
    
    def _advance_phase(self):
        """次のフェーズに進行"""
        if self.phase == self.PHASE_WORKING:
            self.completed_pomodoros += 1
            self.elapsed = 0
            # 4ポモドーロごとに長休憩
            if self.completed_pomodoros % 4 == 0:
                self.phase = self.PHASE_LONG_BREAK
            else:
                self.phase = self.PHASE_SHORT_BREAK
        elif self.phase in [self.PHASE_SHORT_BREAK, self.PHASE_LONG_BREAK]:
            self.elapsed = 0
            self.phase = self.PHASE_WORKING
    
    def get_remaining_time(self):
        """残り時間を秒単位で取得"""
        if self.phase == self.PHASE_IDLE or self.phase == self.PHASE_PAUSED:
            if self.elapsed == 0:
                return self.work_duration
            return self._get_phase_duration() - self.elapsed
        
        phase_duration = self._get_phase_duration()
        return phase_duration - self.elapsed
    
    def _get_phase_duration(self):
        """現在のフェーズの総時間を取得"""
        if self.phase == self.PHASE_WORKING:
            return self.work_duration
        elif self.phase == self.PHASE_SHORT_BREAK:
            return self.short_break
        elif self.phase == self.PHASE_LONG_BREAK:
            return self.long_break
        return self.work_duration
    
    def get_progress_percentage(self):
        """進捗をパーセンテージで取得（0-100）"""
        total = self._get_phase_duration()
        if total == 0:
            return 0
        return int((self.elapsed / total) * 100)
    
    def _get_status(self):
        """現在のステータスを辞書で返す"""
        return {
            "phase": self.phase,
            "elapsed": self.elapsed,
            "remaining": self.get_remaining_time(),
            "completed_pomodoros": self.completed_pomodoros,
            "progress_percentage": self.get_progress_percentage(),
            "phase_name": self._get_phase_name()
        }
    
    def _get_phase_name(self):
        """フェーズの日本語名を返す"""
        names = {
            self.PHASE_WORKING: "作業中",
            self.PHASE_SHORT_BREAK: "短い休憩中",
            self.PHASE_LONG_BREAK: "長い休憩中",
            self.PHASE_IDLE: "待機中",
            self.PHASE_PAUSED: "一時停止中"
        }
        return names.get(self.phase, "不明")
```

- [ ] `src/validators.py` 実装
  ```python
  class ValidationError(Exception):
      pass
  
  def validate_duration(duration):
      if not isinstance(duration, int) or duration <= 0:
          raise ValidationError("Duration must be positive integer")
      if duration > 3600:
          raise ValidationError("Duration must be less than 1 hour")
      return duration
  
  def validate_user_id(user_id):
      if not isinstance(user_id, str) or len(user_id) == 0:
          raise ValidationError("Invalid user_id")
      return user_id
  ```

### 1.3 テスト実装

- [ ] `tests/test_timer.py` - タイマーロジックの完全テスト
  - タイマー初期化テスト
  - 開始・一時停止・再開テスト
  - tick()の動作テスト
  - フェーズ完了判定テスト
  - ポモドーロカウントテスト
  - 4ポモドーロ後の長休憩切り替えテスト
  - 進捗パーセンテージ計算テスト

- [ ] `tests/test_validators.py` - バリデーション関数テスト

**達成条件**：テストカバレッジ 100%（`src/timer.py` と `src/validators.py`）

---

## Sprint 2: ストレージ + セッション管理

**目標**：データ永続化とセッション管理機能の実装

**期間**：1週間

### 2.1 ストレージ実装

#### `src/storage.py`

```python
from abc import ABC, abstractmethod
import json
import os
from datetime import datetime

class StorageInterface(ABC):
    @abstractmethod
    def save(self, key, data): pass
    
    @abstractmethod
    def load(self, key): pass
    
    @abstractmethod
    def delete(self, key): pass
    
    @abstractmethod
    def list_keys(self): pass

class MemoryStorage(StorageInterface):
    """テスト用インメモリストレージ"""
    def __init__(self):
        self.data = {}
    
    def save(self, key, data):
        self.data[key] = data
    
    def load(self, key):
        return self.data.get(key)
    
    def delete(self, key):
        if key in self.data:
            del self.data[key]
    
    def list_keys(self):
        return list(self.data.keys())

class FileStorage(StorageInterface):
    """本番用ファイルベースストレージ"""
    def __init__(self, base_dir="data"):
        self.base_dir = base_dir
        os.makedirs(base_dir, exist_ok=True)
    
    def _get_file_path(self, key):
        return os.path.join(self.base_dir, f"{key}.json")
    
    def save(self, key, data):
        file_path = self._get_file_path(key)
        with open(file_path, 'w') as f:
            json.dump(data, f)
    
    def load(self, key):
        file_path = self._get_file_path(key)
        if os.path.exists(file_path):
            with open(file_path, 'r') as f:
                return json.load(f)
        return None
    
    def delete(self, key):
        file_path = self._get_file_path(key)
        if os.path.exists(file_path):
            os.remove(file_path)
    
    def list_keys(self):
        return [f[:-5] for f in os.listdir(self.base_dir) if f.endswith('.json')]
```

### 2.2 セッション管理実装

#### `src/session.py`

```python
from datetime import datetime
from .timer import PomodoroTimer

class SessionManager:
    """ユーザーセッション管理"""
    
    def __init__(self, storage=None, timer_class=None):
        self.storage = storage
        self.timer_class = timer_class or PomodoroTimer
        self.current_session = None
    
    def create_session(self, user_id):
        """新規セッション作成"""
        session = {
            "user_id": user_id,
            "created_at": datetime.now().isoformat(),
            "timer": self._serialize_timer(self.timer_class()),
            "completed_pomodoros": 0,
            "total_work_time": 0,
            "history": []
        }
        self.current_session = session
        if self.storage:
            self.storage.save(f"session_{user_id}", session)
        return session
    
    def load_session(self, user_id):
        """既存セッション読み込み"""
        if not self.storage:
            return None
        session = self.storage.load(f"session_{user_id}")
        self.current_session = session
        return session
    
    def save_session(self):
        """セッションを保存"""
        if self.current_session and self.storage:
            user_id = self.current_session["user_id"]
            self.storage.save(f"session_{user_id}", self.current_session)
    
    def delete_session(self, user_id):
        """セッション削除"""
        if self.storage:
            self.storage.delete(f"session_{user_id}")
    
    def get_statistics(self, user_id):
        """ユーザーの統計情報を取得"""
        session = self.load_session(user_id)
        if not session:
            return None
        
        total_pomodoros = session.get("completed_pomodoros", 0)
        total_work_time = total_pomodoros * 25 * 60  # 秒単位
        
        return {
            "completed_pomodoros": total_pomodoros,
            "total_work_time_seconds": total_work_time,
            "total_work_time_formatted": self._format_time(total_work_time)
        }
    
    @staticmethod
    def _serialize_timer(timer):
        """タイマーオブジェクトを辞書にシリアライズ"""
        return {
            "elapsed": timer.elapsed,
            "phase": timer.phase,
            "completed_pomodoros": timer.completed_pomodoros
        }
    
    @staticmethod
    def _deserialize_timer(timer_data):
        """辞書をタイマーオブジェクトにデシリアライズ"""
        timer = PomodoroTimer()
        timer.elapsed = timer_data.get("elapsed", 0)
        timer.phase = timer_data.get("phase", "idle")
        timer.completed_pomodoros = timer_data.get("completed_pomodoros", 0)
        return timer
    
    @staticmethod
    def _format_time(seconds):
        """秒を「時間分」形式にフォーマット"""
        hours = seconds // 3600
        minutes = (seconds % 3600) // 60
        if hours > 0:
            return f"{hours}時間{minutes}分"
        return f"{minutes}分"
```

### 2.3 テスト実装

- [ ] `tests/test_storage.py` - ストレージテスト
  - MemoryStorage 保存/読み込み/削除
  - FileStorage 保存/読み込み/削除

- [ ] `tests/test_session.py` - セッション管理テスト
  - セッション作成
  - セッション保存/読み込み
  - セッション削除
  - 統計情報計算

**達成条件**：テストカバレッジ 95%以上

---

## Sprint 3: Flask API実装 + HTML/CSS基本実装

**目標**：バックエンドのAPIエンドポイント実装と、UI仕様に基づくHTML/CSS

**期間**：1.5週間

### 3.1 Flask アプリケーション実装

#### `app.py`

```python
from flask import Flask, render_template, request, jsonify
from config import Config, DevelopmentConfig
from src.timer import PomodoroTimer
from src.session import SessionManager
from src.storage import FileStorage
from src.validators import ValidationError

app = Flask(__name__)
app.config.from_object(DevelopmentConfig)

# DI: 依存性の注入
storage = FileStorage(base_dir="data")
session_manager = SessionManager(storage=storage, timer_class=PomodoroTimer)

# ========== ビュー ==========

@app.route('/')
def index():
    """メインページ"""
    return render_template('index.html')

# ========== API: セッション管理 ==========

@app.route('/api/session/create', methods=['POST'])
def create_session():
    """セッション作成"""
    try:
        user_id = request.json.get('user_id', 'default_user')
        session = session_manager.create_session(user_id)
        return jsonify({
            "status": "success",
            "session_id": session["user_id"],
            "data": session
        }), 201
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 400

@app.route('/api/session/<user_id>', methods=['GET'])
def get_session(user_id):
    """セッション情報取得"""
    try:
        session = session_manager.load_session(user_id)
        if session is None:
            return jsonify({"status": "error", "message": "Session not found"}), 404
        return jsonify({"status": "success", "data": session}), 200
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 400

# ========== API: タイマー制御 ==========

@app.route('/api/timer/start', methods=['POST'])
def timer_start():
    """タイマー開始"""
    try:
        if not session_manager.current_session:
            raise ValueError("Session not initialized")
        
        # TODO: タイマーオブジェクト管理をセッションに組み込む
        # ここではスケルトン実装
        return jsonify({"status": "success"}), 200
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 400

@app.route('/api/timer/status', methods=['GET'])
def timer_status():
    """タイマー状態取得"""
    try:
        if not session_manager.current_session:
            raise ValueError("Session not initialized")
        
        # TODO: 実装
        return jsonify({"status": "success"}), 200
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 400

@app.route('/api/timer/pause', methods=['POST'])
def timer_pause():
    """タイマー一時停止"""
    try:
        # TODO: 実装
        return jsonify({"status": "success"}), 200
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 400

@app.route('/api/timer/resume', methods=['POST'])
def timer_resume():
    """タイマー再開"""
    try:
        # TODO: 実装
        return jsonify({"status": "success"}), 200
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 400

@app.route('/api/timer/reset', methods=['POST'])
def timer_reset():
    """タイマーリセット"""
    try:
        # TODO: 実装
        return jsonify({"status": "success"}), 200
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 400

# ========== API: 統計情報 ==========

@app.route('/api/statistics/today', methods=['GET'])
def statistics_today():
    """本日の統計"""
    try:
        user_id = request.args.get('user_id', 'default_user')
        stats = session_manager.get_statistics(user_id)
        if stats is None:
            return jsonify({"status": "error", "message": "No data"}), 404
        return jsonify({"status": "success", "data": stats}), 200
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 400

# ========== エラーハンドリング ==========

@app.errorhandler(400)
def bad_request(e):
    return jsonify({"status": "error", "message": "Bad Request"}), 400

@app.errorhandler(404)
def not_found(e):
    return jsonify({"status": "error", "message": "Not Found"}), 404

@app.errorhandler(500)
def server_error(e):
    return jsonify({"status": "error", "message": "Internal Server Error"}), 500

if __name__ == '__main__':
    app.run(debug=True)
```

### 3.2 HTML テンプレート実装

#### `templates/index.html`

**UI仕様に基づく実装**：
- 紫色カラースキーム
- 円形プログレスバー
- 大きなタイマー表示（MM:SS）
- 状態表示（作業中、休憩中など）
- 開始・リセットボタン
- 本日の進捗セクション（完了数・合計時間）

```html
<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ポモドーロタイマー</title>
    <link rel="stylesheet" href="{{ url_for('static', filename='css/style.css') }}">
</head>
<body>
    <div class="app-container">
        <div class="timer-card">
            <!-- タイトル -->
            <div class="card-header">
                <h1>ポモドーロタイマー</h1>
                <div class="window-controls">
                    <button class="btn-minimize">−</button>
                    <button class="btn-maximize">□</button>
                    <button class="btn-close">×</button>
                </div>
            </div>

            <!-- メインコンテンツ -->
            <div class="card-body">
                <!-- 状態表示 -->
                <div class="status-display" id="statusDisplay">作業中</div>

                <!-- タイマー表示 -->
                <div class="timer-display">
                    <!-- 円形プログレスバー -->
                    <svg class="circular-progress" viewBox="0 0 100 100">
                        <!-- 背景の円 -->
                        <circle class="progress-background" cx="50" cy="50" r="45"></circle>
                        <!-- 進捗の円 -->
                        <circle class="progress-bar" id="progressBar" cx="50" cy="50" r="45" style="stroke-dashoffset: 0;"></circle>
                    </svg>

                    <!-- タイマー表示テキスト -->
                    <div class="timer-text">
                        <span id="timerDisplay">25:00</span>
                    </div>
                </div>

                <!-- ボタン -->
                <div class="button-group">
                    <button id="btnStart" class="btn btn-primary">開始</button>
                    <button id="btnReset" class="btn btn-secondary">リセット</button>
                </div>
            </div>

            <!-- 本日の進捗セクション -->
            <div class="card-footer">
                <div class="progress-section">
                    <div class="progress-title">今日の進捗</div>
                    <div class="progress-stats">
                        <div class="stat-item">
                            <div class="stat-value" id="completedCount">4</div>
                            <div class="stat-label">完了</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value" id="totalTime">1時間40分</div>
                            <div class="stat-label">集中時間</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- JavaScript -->
    <script src="{{ url_for('static', filename='js/api.js') }}"></script>
    <script src="{{ url_for('static', filename='js/timer.js') }}"></script>
    <script src="{{ url_for('static', filename='js/ui.js') }}"></script>
    <script src="{{ url_for('static', filename='js/app.js') }}"></script>
</body>
</html>
```

### 3.3 CSS実装

#### `static/css/style.css`

**重点**：
- 紫色カラースキーム（#6366f1など）
- 円形プログレスバー
- レスポンシブデザイン
- ボタンのホバーアニメーション

```css
/* ========== 変数・リセット ========== */

:root {
    --primary-color: #6366f1;
    --primary-light: #818cf8;
    --secondary-color: #a5b4fc;
    --text-dark: #1f2937;
    --text-light: #6b7280;
    --bg-light: #f9fafb;
    --bg-white: #ffffff;
    --border-radius: 16px;
    --shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 20px;
}

/* ========== メインコンテナ ========== */

.app-container {
    width: 100%;
    max-width: 464px;
}

.timer-card {
    background: var(--bg-white);
    border-radius: var(--border-radius);
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
    overflow: hidden;
    display: flex;
    flex-direction: column;
}

/* ========== ヘッダー ========== */

.card-header {
    padding: 20px;
    border-bottom: 1px solid #e5e7eb;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.card-header h1 {
    font-size: 18px;
    font-weight: 600;
    color: var(--text-dark);
}

.window-controls {
    display: flex;
    gap: 8px;
}

.window-controls button {
    width: 32px;
    height: 32px;
    border: none;
    background: transparent;
    color: var(--text-light);
    font-size: 20px;
    cursor: pointer;
    border-radius: 4px;
    transition: background 0.2s;
}

.window-controls button:hover {
    background: var(--bg-light);
}

/* ========== ボディ ========== */

.card-body {
    padding: 40px 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 30px;
}

/* ========== ステータス表示 ========== */

.status-display {
    font-size: 16px;
    color: var(--text-light);
    font-weight: 500;
    letter-spacing: 1px;
}

/* ========== タイマー表示 ========== */

.timer-display {
    position: relative;
    width: 240px;
    height: 240px;
    display: flex;
    justify-content: center;
    align-items: center;
}

.circular-progress {
    position: absolute;
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
}

.progress-background {
    fill: none;
    stroke: #e5e7eb;
    stroke-width: 8;
}

.progress-bar {
    fill: none;
    stroke: var(--primary-color);
    stroke-width: 8;
    stroke-dasharray: 282.7;
    stroke-linecap: round;
    transition: stroke-dashoffset 0.1s linear;
}

.timer-text {
    position: relative;
    z-index: 1;
    text-align: center;
}

.timer-text span {
    font-size: 64px;
    font-weight: 700;
    color: var(--text-dark);
    font-variant-numeric: tabular-nums;
}

/* ========== ボタングループ ========== */

.button-group {
    display: flex;
    gap: 12px;
    width: 100%;
    justify-content: center;
}

.btn {
    padding: 12px 32px;
    font-size: 16px;
    font-weight: 600;
    border: none;
    border-radius: 24px;
    cursor: pointer;
    transition: all 0.3s ease;
    min-width: 120px;
}

.btn-primary {
    background: var(--primary-color);
    color: white;
    flex: 1;
    max-width: 150px;
}

.btn-primary:hover {
    background: #5558e3;
    box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
    transform: translateY(-2px);
}

.btn-primary:active {
    transform: translateY(0);
}

.btn-secondary {
    background: white;
    color: var(--primary-color);
    border: 2px solid var(--primary-color);
    flex: 1;
    max-width: 150px;
}

.btn-secondary:hover {
    background: var(--bg-light);
    transform: translateY(-2px);
}

.btn-secondary:active {
    transform: translateY(0);
}

/* ========== フッター（進捗セクション） ========== */

.card-footer {
    background: #f0f3ff;
    padding: 24px 20px;
    border-top: 1px solid #e5e7eb;
}

.progress-section {
    text-align: center;
}

.progress-title {
    font-size: 14px;
    color: var(--text-light);
    margin-bottom: 16px;
    font-weight: 600;
}

.progress-stats {
    display: flex;
    justify-content: space-around;
    gap: 20px;
}

.stat-item {
    flex: 1;
}

.stat-value {
    font-size: 28px;
    font-weight: 700;
    color: var(--primary-color);
    margin-bottom: 4px;
}

.stat-label {
    font-size: 12px;
    color: var(--text-light);
    font-weight: 500;
}

/* ========== レスポンシブ ========== */

@media (max-width: 480px) {
    .timer-display {
        width: 180px;
        height: 180px;
    }

    .timer-text span {
        font-size: 48px;
    }

    .btn {
        padding: 10px 24px;
        font-size: 14px;
    }
}

/* ========== アニメーション ========== */

@keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.8; }
}

.timer-display {
    animation: pulse 2s ease-in-out infinite;
    animation-play-state: paused;
}

.timer-display.active {
    animation-play-state: running;
}
```

### 3.4 API テスト

- [ ] `tests/test_api.py` - APIエンドポイントテスト
  - セッション作成API
  - タイマー制御API（スケルトン）
  - 統計情報API

**達成条件**：APIの基本構造完成、エンドポイント稼働

---

## Sprint 4: フロントエンド実装 + API連携

**目標**：JavaScriptでUIを完全に動作させ、APIと連携

**期間**：1.5週間

### 4.1 JavaScript実装

#### `static/js/api.js` - API通信ユーティリティ

```javascript
class PomodoroAPI {
    static async createSession(userId = 'default_user') {
        const response = await fetch('/api/session/create', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: userId })
        });
        return response.json();
    }

    static async getSession(userId) {
        const response = await fetch(`/api/session/${userId}`);
        return response.json();
    }

    static async startTimer() {
        const response = await fetch('/api/timer/start', { method: 'POST' });
        return response.json();
    }

    static async pauseTimer() {
        const response = await fetch('/api/timer/pause', { method: 'POST' });
        return response.json();
    }

    static async resumeTimer() {
        const response = await fetch('/api/timer/resume', { method: 'POST' });
        return response.json();
    }

    static async resetTimer() {
        const response = await fetch('/api/timer/reset', { method: 'POST' });
        return response.json();
    }

    static async getTimerStatus() {
        const response = await fetch('/api/timer/status');
        return response.json();
    }

    static async getStatistics(userId = 'default_user') {
        const response = await fetch(`/api/statistics/today?user_id=${userId}`);
        return response.json();
    }
}
```

#### `static/js/timer.js` - タイマーUI表示

```javascript
class TimerDisplay {
    constructor(timerElementId, progressBarId, statusElementId) {
        this.timerElement = document.getElementById(timerElementId);
        this.progressBar = document.getElementById(progressBarId);
        this.statusElement = document.getElementById(statusElementId);
        this.circumference = 282.7; // 2 * PI * 45 (SVGの半径)
    }

    formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }

    updateTimer(remainingSeconds) {
        this.timerElement.textContent = this.formatTime(remainingSeconds);
    }

    updateProgress(percentage) {
        const offset = this.circumference - (percentage / 100) * this.circumference;
        this.progressBar.style.strokeDashoffset = offset;
    }

    updateStatus(status) {
        const statusTexts = {
            'working': '作業中',
            'short_break': '短い休憩中',
            'long_break': '長い休憩中',
            'idle': '待機中',
            'paused': '一時停止中'
        };
        this.statusElement.textContent = statusTexts[status] || '不明';
    }
}
```

#### `static/js/ui.js` - イベントハンドリング

```javascript
class UIController {
    constructor() {
        this.api = new PomodoroAPI();
        this.display = new TimerDisplay('timerDisplay', 'progressBar', 'statusDisplay');
        this.timerInterval = null;
        this.isRunning = false;
        this.currentStatus = { phase: 'idle', elapsed: 0, remaining: 1500, completed_pomodoros: 0, progress_percentage: 0 };
        
        this.attachEventListeners();
        this.loadStatistics();
    }

    attachEventListeners() {
        document.getElementById('btnStart').addEventListener('click', () => this.handleStart());
        document.getElementById('btnReset').addEventListener('click', () => this.handleReset());
    }

    async handleStart() {
        if (this.isRunning) {
            // 一時停止
            await this.pauseTimer();
        } else {
            // 開始
            await this.startTimer();
        }
    }

    async startTimer() {
        await this.api.startTimer();
        this.isRunning = true;
        this.updateButtonState();
        this.startAutoUpdate();
    }

    async pauseTimer() {
        await this.api.pauseTimer();
        this.isRunning = false;
        this.updateButtonState();
        if (this.timerInterval) clearInterval(this.timerInterval);
    }

    async handleReset() {
        if (this.timerInterval) clearInterval(this.timerInterval);
        this.isRunning = false;
        await this.api.resetTimer();
        this.currentStatus.phase = 'idle';
        this.currentStatus.remaining = 1500;
        this.currentStatus.progress_percentage = 0;
        this.updateDisplay();
        this.updateButtonState();
    }

    startAutoUpdate() {
        if (this.timerInterval) clearInterval(this.timerInterval);
        
        this.timerInterval = setInterval(async () => {
            // サーバーからステータス取得
            const result = await this.api.getTimerStatus();
            if (result.status === 'success') {
                this.currentStatus = result.data;
                this.updateDisplay();
                
                // フェーズ完了時
                if (this.currentStatus.phase !== 'working' && this.currentStatus.phase !== 'short_break' && this.currentStatus.phase !== 'long_break') {
                    clearInterval(this.timerInterval);
                    this.isRunning = false;
                    this.updateButtonState();
                    this.playNotification();
                }
            }
        }, 1000);
    }

    updateDisplay() {
        this.display.updateTimer(this.currentStatus.remaining);
        this.display.updateProgress(this.currentStatus.progress_percentage);
        this.display.updateStatus(this.currentStatus.phase);
    }

    updateButtonState() {
        const btn = document.getElementById('btnStart');
        if (this.isRunning) {
            btn.textContent = '一時停止';
            btn.classList.add('paused');
        } else {
            btn.textContent = '開始';
            btn.classList.remove('paused');
        }
    }

    async loadStatistics() {
        const result = await this.api.getStatistics();
        if (result.status === 'success') {
            document.getElementById('completedCount').textContent = result.data.completed_pomodoros;
            document.getElementById('totalTime').textContent = result.data.total_work_time_formatted;
        }
    }

    playNotification() {
        // TODO: 音声・デスクトップ通知
        console.log('Notification!');
    }
}
```

#### `static/js/app.js` - メイン初期化

```javascript
document.addEventListener('DOMContentLoaded', () => {
    const controller = new UIController();
});
```

**タスク**：
- [ ] `api.js` 実装
- [ ] `timer.js` 実装
- [ ] `ui.js` 実装
- [ ] `app.js` 実装
- [ ] JavaScriptテスト作成（Jest/Vitest）

**達成条件**：
- ブラウザで「開始」ボタンをクリック → カウントダウン開始
- 「一時停止」ボタンをクリック → カウント停止
- 「リセット」ボタンをクリック → 初期状態に戻す

---

## Sprint 5: バックエンド統合 + タイマー状態管理

**目標**：バックエンド側でタイマー状態を管理し、API経由で提供

**期間**：1週間

### 5.1 タイマー状態管理

- [ ] セッション内でタイマー状態を保持
- [ ] API経由での状態提供
- [ ] 定期的な保存（クライアント・サーバー同期）

### 5.2 APIエンドポイント実装

- [ ] `POST /api/timer/start` - 完全実装
- [ ] `POST /api/timer/pause` - 完全実装
- [ ] `POST /api/timer/resume` - 完全実装
- [ ] `POST /api/timer/reset` - 完全実装
- [ ] `GET /api/timer/status` - 完全実装

**タスク**：
- [ ] バックエンド実装
- [ ] 統合テスト

---

## Sprint 6: ローカルストレージ + 状態永続化

**目標**：ブラウザリロード後も状態を保持

**期間**：1週間

### 6.1 ローカルストレージ実装

- [ ] `static/js/storage.js` - ブラウザストレージ操作
- [ ] セッション自動復元
- [ ] ブラウザ永遠化との同期

**達成条件**：ページリロード後も状態が復元される

---

## Sprint 7: テスト・品質管理

**目標**：テストカバレッジ向上と最適化

**期間**：1週間

**タスク**：
- [ ] ユニットテスト拡充
- [ ] 統合テスト実装
- [ ] E2Eテスト（Selenium）
- [ ] パフォーマンス最適化

**達成条件**：テストカバレッジ 90%以上

---

## 実装完了チェックリスト

### Phase 1: MVP完成
- [ ] Sprint 1-4 完成
- [ ] 動作するポモドーロタイマーUI
- [ ] 基本的なAPI連携
- [ ] テスト環境構築

### Phase 2: 完成度向上
- [ ] Sprint 5-7 完成
- [ ] 状態管理・永続化
- [ ] テスト完成

### 次のステップ
- Phase 3: 設定・通知機能
- Phase 4: 統計・拡張機能

