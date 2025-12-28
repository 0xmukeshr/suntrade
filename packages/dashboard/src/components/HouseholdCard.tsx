import { Household } from '../types';

interface HouseholdCardProps {
  household: Household;
  onClick?: () => void;
}

export function HouseholdCard({ household, onClick }: HouseholdCardProps) {
  const statusClass = household.status === 'surplus' 
    ? 'status-surplus' 
    : household.status === 'deficit' 
    ? 'status-deficit' 
    : 'status-balanced';
  
  const netClass = household.net_kw >= 0 ? 'surplus' : 'deficit';
  
  return (
    <div 
      className={`glass-card household-card ${household.status} fade-in`}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      <div className="household-header">
        <div>
          <div className="household-name">{household.name}</div>
          <div className="household-id">{household.household_id}</div>
        </div>
        <span className={`household-status ${statusClass}`}>
          {household.status}
        </span>
      </div>
      
      <div className="household-metrics">
        <div className="metric">
          <div className="metric-label">Production</div>
          <div className="metric-value production">
            {household.production_kw.toFixed(1)} kW
          </div>
        </div>
        <div className="metric">
          <div className="metric-label">Consumption</div>
          <div className="metric-value consumption">
            {household.consumption_kw.toFixed(1)} kW
          </div>
        </div>
        <div className="metric" style={{ gridColumn: 'span 2' }}>
          <div className="metric-label">Net Production</div>
          <div className={`metric-value ${netClass}`}>
            {household.net_kw >= 0 ? '+' : ''}{household.net_kw.toFixed(2)} kW
          </div>
        </div>
      </div>
      
      <div className="household-reputation">
        <div className="reputation-bar">
          <div 
            className="reputation-fill" 
            style={{ width: `${household.reputation * 100}%` }}
          />
        </div>
        <span className="reputation-value">
          {(household.reputation * 100).toFixed(0)}%
        </span>
      </div>
    </div>
  );
}
