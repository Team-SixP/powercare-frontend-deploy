import { useState } from 'react';

// Bar chart of reports per day for the last 30 days, with today highlighted.
// days: [{ date: '2026-12-23', count: 7 }, ...] oldest first, today last.

const formatDay = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
  });

function ReportsTrend({ days }) {
  const [hovered, setHovered] = useState(null);

  if (!days?.length) return null;

  const today = days[days.length - 1];
  const before = days.slice(0, -1);
  const beforeMax = Math.max(0, ...before.map((day) => day.count));
  const beforeAverage =
    before.reduce((sum, day) => sum + day.count, 0) / (before.length || 1);
  const chartMax = Math.max(1, beforeMax, today.count);

  // Headline: call out a spike, otherwise just say what today looks like
  const isSpike = today.count >= 3 && today.count > beforeMax;
  const headline = isSpike
    ? `Busiest day in 30 days: ${today.count} reports today`
    : `${today.count} ${today.count === 1 ? 'report' : 'reports'} today`;
  const subline = `Before today: ${beforeAverage.toFixed(1)} a day on average, never more than ${beforeMax}.`;

  const active = hovered === null ? null : days[hovered];

  return (
    <section className="manager-trend" aria-labelledby="trend-title">
      <div className="trend-heading">
        <h2 id="trend-title">Reports, last 30 days</h2>
        <p className="trend-headline">
          {headline}
        </p>
        <p className="trend-subline">{subline}</p>
      </div>

      <div className="trend-chart">
        <div className="trend-plot" onMouseLeave={() => setHovered(null)}>
          <span className="trend-max-line" aria-hidden="true">
            <span>{chartMax}</span>
          </span>

          {days.map((day, index) => {
            const isToday = index === days.length - 1;
            const height = (day.count / chartMax) * 100;

            return (
              <div
                key={day.date}
                className="trend-slot"
                onMouseEnter={() => setHovered(index)}
                onFocus={() => setHovered(index)}
                onBlur={() => setHovered(null)}
                tabIndex={0}
                aria-label={`${isToday ? 'Today' : formatDay(day.date)}: ${day.count} ${day.count === 1 ? 'report' : 'reports'}`}
              >
                {isToday && day.count > 0 && (
                  <span
                    className="trend-today-value"
                    style={{ bottom: `${height}%` }}
                    aria-hidden="true"
                  >
                    {day.count}
                  </span>
                )}
                <span
                  className={isToday ? 'trend-bar trend-bar-today' : 'trend-bar'}
                  style={{ height: `${height}%` }}
                />
              </div>
            );
          })}

          {active && (
            <div
              className="trend-tooltip"
              style={{
                left: `${((hovered + 0.5) / days.length) * 100}%`,
                // Keep the tooltip inside the chart near the edges
                transform: `translate(${
                  hovered < days.length * 0.15
                    ? '-15%'
                    : hovered > days.length * 0.85
                      ? '-85%'
                      : '-50%'
                }, -100%)`,
              }}
              role="status"
            >
              <strong>
                {hovered === days.length - 1 ? 'Today' : formatDay(active.date)}
              </strong>
              <span>
                {active.count} {active.count === 1 ? 'report' : 'reports'}
              </span>
            </div>
          )}
        </div>

        <div className="trend-axis" aria-hidden="true">
          <span>{formatDay(days[0].date)}</span>
          <span>Today</span>
        </div>
      </div>

      {/* Same numbers as a table, for screen readers */}
      <table className="visually-hidden">
        <caption>Reports per day, last 30 days</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Reports</th>
          </tr>
        </thead>
        <tbody>
          {days.map((day) => (
            <tr key={day.date}>
              <td>{formatDay(day.date)}</td>
              <td>{day.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default ReportsTrend;
