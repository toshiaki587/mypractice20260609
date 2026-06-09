"""
Pomodoro Timer Configuration
"""

class Config:
    """Base configuration"""
    DEBUG = False
    TESTING = False
    # 時間設定（秒単位）
    WORK_DURATION = 25 * 60  # 25分
    SHORT_BREAK_DURATION = 5 * 60  # 5分
    LONG_BREAK_DURATION = 15 * 60  # 15分
    SESSIONS_UNTIL_LONG_BREAK = 4  # 4セッション後にロングブレーク


class DevelopmentConfig(Config):
    """Development configuration"""
    DEBUG = True


class TestingConfig(Config):
    """Testing configuration"""
    TESTING = True
    # テスト用に短い時間に設定
    WORK_DURATION = 1  # 1秒
    SHORT_BREAK_DURATION = 1  # 1秒
    LONG_BREAK_DURATION = 1  # 1秒


class ProductionConfig(Config):
    """Production configuration"""
    DEBUG = False


# 環境に応じた設定を選択
config = {
    'development': DevelopmentConfig,
    'testing': TestingConfig,
    'production': ProductionConfig,
    'default': DevelopmentConfig
}
