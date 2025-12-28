import { LeaderboardEntry } from '../types';

interface ReputationLeaderboardProps {
  leaderboard: LeaderboardEntry[];
}

const tierColors: Record<string, string> = {
  excellent: 'var(--accent-solar)',
  good: 'var(--accent-success)',
  fair: 'var(--accent-energy)',
  average: 'var(--accent-purple)',
  poor: 'var(--accent-danger)',
};

export function ReputationLeaderboard({ leaderboard }: ReputationLeaderboardProps) {
  return (
    <div className="glass-card leaderboard fade-in">
      <div className="section-header">
        <h2 className="section-title">🏆 Reputation Leaderboard</h2>
        <span className="section-badge">Top Forecasters</span>
      </div>

      {leaderboard.map((entry) => (
        <div key={entry.household_id} className="leaderboard-item">
          <div className={`leaderboard-rank rank-${entry.rank}`}>
            {entry.rank}
          </div>
          <div className="leaderboard-info">
            <div className="leaderboard-name">{entry.name}</div>
            <div 
              className="leaderboard-tier"
              style={{ color: tierColors[entry.tier] || 'var(--text-muted)' }}
            >
              {entry.tier.charAt(0).toUpperCase() + entry.tier.slice(1)}
            </div>
          </div>
          <div className="leaderboard-score">
            {(entry.reputation * 100).toFixed(0)}%
          </div>
        </div>
      ))}
    </div>
  );
}
