-- Nubra Algorithmic Trading Platform Database Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
    user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- User profiles table
CREATE TABLE user_profiles (
    user_id UUID PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
    trading_experience VARCHAR(20) DEFAULT 'beginner' CHECK (trading_experience IN ('beginner', 'intermediate', 'advanced')),
    risk_tolerance VARCHAR(20) DEFAULT 'moderate' CHECK (risk_tolerance IN ('conservative', 'moderate', 'aggressive')),
    trading_goals JSONB DEFAULT '[]',
    preferred_instruments JSONB DEFAULT '[]',
    available_capital DECIMAL(15,2) DEFAULT 0,
    trading_timeframe VARCHAR(20) DEFAULT 'day' CHECK (trading_timeframe IN ('scalping', 'day', 'swing', 'position')),
    onboarding_current_step INTEGER DEFAULT 0,
    onboarding_completed_modules JSONB DEFAULT '[]',
    onboarding_practice_hours DECIMAL(5,2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Trading strategies table
CREATE TABLE trading_strategies (
    strategy_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_by UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    is_public BOOLEAN DEFAULT FALSE,
    indicators JSONB DEFAULT '[]',
    conditions JSONB DEFAULT '[]',
    actions JSONB DEFAULT '[]',
    risk_controls JSONB DEFAULT '[]',
    backtest_results JSONB DEFAULT '[]',
    live_performance JSONB,
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'backtested', 'live', 'paused')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Trades table
CREATE TABLE trades (
    trade_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    strategy_id UUID REFERENCES trading_strategies(strategy_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    instrument VARCHAR(50) NOT NULL,
    side VARCHAR(10) NOT NULL CHECK (side IN ('buy', 'sell')),
    quantity DECIMAL(15,4) NOT NULL,
    entry_price DECIMAL(15,4) NOT NULL,
    exit_price DECIMAL(15,4),
    entry_time TIMESTAMP WITH TIME ZONE NOT NULL,
    exit_time TIMESTAMP WITH TIME ZONE,
    pnl DECIMAL(15,2),
    fees DECIMAL(10,2) DEFAULT 0,
    tags JSONB DEFAULT '[]',
    status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'closed', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Trading analysis table
CREATE TABLE trading_analysis (
    analysis_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    analysis_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    frequent_timeframes JSONB DEFAULT '[]',
    common_instruments JSONB DEFAULT '[]',
    average_hold_time DECIMAL(10,2) DEFAULT 0,
    risk_tolerance_calculated VARCHAR(20) DEFAULT 'medium',
    total_return DECIMAL(10,4) DEFAULT 0,
    sharpe_ratio DECIMAL(8,4) DEFAULT 0,
    max_drawdown DECIMAL(8,4) DEFAULT 0,
    win_rate DECIMAL(5,2) DEFAULT 0,
    automation_opportunities JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Strategy recommendations table
CREATE TABLE strategy_recommendations (
    recommendation_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    strategy_id UUID NOT NULL REFERENCES trading_strategies(strategy_id) ON DELETE CASCADE,
    match_score DECIMAL(5,2) NOT NULL,
    risk_level VARCHAR(20) NOT NULL CHECK (risk_level IN ('low', 'medium', 'high')),
    expected_return DECIMAL(8,4) NOT NULL,
    backtest_period VARCHAR(50),
    backtest_total_return DECIMAL(8,4),
    backtest_sharpe_ratio DECIMAL(8,4),
    backtest_max_drawdown DECIMAL(8,4),
    reasons_for_match JSONB DEFAULT '[]',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Market data table (for caching)
CREATE TABLE market_data (
    data_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    symbol VARCHAR(20) NOT NULL,
    price DECIMAL(15,4) NOT NULL,
    volume BIGINT DEFAULT 0,
    bid DECIMAL(15,4),
    ask DECIMAL(15,4),
    change_amount DECIMAL(15,4),
    change_percent DECIMAL(8,4),
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Performance metrics table
CREATE TABLE performance_metrics (
    metric_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    strategy_id UUID NOT NULL REFERENCES trading_strategies(strategy_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    total_return DECIMAL(10,4) NOT NULL,
    annualized_return DECIMAL(10,4) NOT NULL,
    sharpe_ratio DECIMAL(8,4) NOT NULL,
    sortino_ratio DECIMAL(8,4) NOT NULL,
    max_drawdown DECIMAL(8,4) NOT NULL,
    win_rate DECIMAL(5,2) NOT NULL,
    profit_factor DECIMAL(8,4) NOT NULL,
    total_trades INTEGER NOT NULL,
    equity_curve JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Refresh tokens table
CREATE TABLE refresh_tokens (
    token_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_revoked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Notifications table
CREATE TABLE notifications (
    notification_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSONB DEFAULT '{}',
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Audit log table
CREATE TABLE audit_logs (
    log_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(user_id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50) NOT NULL,
    resource_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at);

CREATE INDEX idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX idx_user_profiles_trading_experience ON user_profiles(trading_experience);
CREATE INDEX idx_user_profiles_risk_tolerance ON user_profiles(risk_tolerance);

CREATE INDEX idx_trading_strategies_created_by ON trading_strategies(created_by);
CREATE INDEX idx_trading_strategies_status ON trading_strategies(status);
CREATE INDEX idx_trading_strategies_is_public ON trading_strategies(is_public);
CREATE INDEX idx_trading_strategies_created_at ON trading_strategies(created_at);

CREATE INDEX idx_trades_strategy_id ON trades(strategy_id);
CREATE INDEX idx_trades_user_id ON trades(user_id);
CREATE INDEX idx_trades_instrument ON trades(instrument);
CREATE INDEX idx_trades_status ON trades(status);
CREATE INDEX idx_trades_entry_time ON trades(entry_time);

CREATE INDEX idx_trading_analysis_user_id ON trading_analysis(user_id);
CREATE INDEX idx_trading_analysis_date ON trading_analysis(analysis_date);

CREATE INDEX idx_strategy_recommendations_user_id ON strategy_recommendations(user_id);
CREATE INDEX idx_strategy_recommendations_strategy_id ON strategy_recommendations(strategy_id);
CREATE INDEX idx_strategy_recommendations_match_score ON strategy_recommendations(match_score DESC);
CREATE INDEX idx_strategy_recommendations_active ON strategy_recommendations(is_active);

CREATE INDEX idx_market_data_symbol ON market_data(symbol);
CREATE INDEX idx_market_data_timestamp ON market_data(timestamp DESC);

CREATE INDEX idx_performance_metrics_strategy_id ON performance_metrics(strategy_id);
CREATE INDEX idx_performance_metrics_user_id ON performance_metrics(user_id);
CREATE INDEX idx_performance_metrics_period ON performance_metrics(period_start, period_end);

CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_expires_at ON refresh_tokens(expires_at);
CREATE INDEX idx_refresh_tokens_revoked ON refresh_tokens(is_revoked);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add updated_at triggers to relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_trading_strategies_updated_at BEFORE UPDATE ON trading_strategies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_trades_updated_at BEFORE UPDATE ON trades
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default data
INSERT INTO users (user_id, email, password_hash, first_name, last_name, role, is_verified) VALUES
('00000000-0000-0000-0000-000000000001', 'admin@nubra.io', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PqhEIu', 'Admin', 'User', 'admin', true),
('00000000-0000-0000-0000-000000000002', 'demo@nubra.io', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PqhEIu', 'Demo', 'User', 'user', true);

-- Insert default user profiles
INSERT INTO user_profiles (user_id, trading_experience, risk_tolerance, available_capital) VALUES
('00000000-0000-0000-0000-000000000001', 'advanced', 'aggressive', 100000.00),
('00000000-0000-0000-0000-000000000002', 'beginner', 'conservative', 10000.00);

-- Insert sample trading strategies
INSERT INTO trading_strategies (strategy_id, name, description, created_by, is_public, status) VALUES
('00000000-0000-0000-0000-000000000001', 'Simple Moving Average Crossover', 'A basic strategy using SMA crossover signals', '00000000-0000-0000-0000-000000000001', true, 'backtested'),
('00000000-0000-0000-0000-000000000002', 'RSI Mean Reversion', 'Buy oversold and sell overbought based on RSI', '00000000-0000-0000-0000-000000000001', true, 'backtested'),
('00000000-0000-0000-0000-000000000003', 'Momentum Breakout', 'Trade breakouts with volume confirmation', '00000000-0000-0000-0000-000000000001', true, 'backtested');