import React, { useState, useMemo } from 'react';
import { parseNaturalDateQuery, type ParsedQueryResult } from '../utils/nlDateParser';
import type { HolidayItem } from '../utils/dateEngine';

interface QuickQueryBarProps {
  todayISO: string;
  workingWeekdays: boolean[];
  holidays: HolidayItem[];
  onApplyQuery: (result: ParsedQueryResult) => void;
}

const SAMPLE_QUERIES = [
  '45 days from today',
  '10 business days from today',
  'days until 2027-01-01',
];

export const QuickQueryBar: React.FC<QuickQueryBarProps> = ({
  todayISO,
  workingWeekdays,
  holidays,
  onApplyQuery,
}) => {
  const [query, setQuery] = useState('');

  const parsed = useMemo(
    () => parseNaturalDateQuery(query, todayISO, workingWeekdays, holidays),
    [query, todayISO, workingWeekdays, holidays]
  );

  const handleApply = () => {
    if (parsed.matched) {
      onApplyQuery(parsed);
      setQuery('');
    }
  };

  return (
    <div className="query-bar-wrap">
      <div className="query-input-row">
        <input
          type="text"
          className="input query-input"
          placeholder='Quick query: "45 days from today" or "10 business days from today"'
          aria-label="Natural language date query"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && parsed.matched) {
              e.preventDefault();
              handleApply();
            } else if (e.key === 'Escape') {
              setQuery('');
            }
          }}
        />
        {query && (
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => setQuery('')}
            aria-label="Clear query"
          >
            Clear
          </button>
        )}
      </div>

      {!query && (
        <div className="query-hints">
          {SAMPLE_QUERIES.map((sample) => (
            <button
              key={sample}
              type="button"
              className="query-hint-chip"
              onClick={() => setQuery(sample)}
            >
              {sample}
            </button>
          ))}
        </div>
      )}

      {query.trim() !== '' && (
        <div className={`query-result-banner ${parsed.matched ? 'matched' : 'unmatched'}`}>
          {parsed.matched ? (
            <>
              <div className="query-result-text">
                <strong className="tabular">{parsed.headline}</strong>
                <span>{parsed.subline}</span>
              </div>
              <button type="button" className="btn btn-sm btn-primary" onClick={handleApply}>
                Open in tool
              </button>
            </>
          ) : (
            <div className="query-result-text">
              <span>{parsed.hint}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
