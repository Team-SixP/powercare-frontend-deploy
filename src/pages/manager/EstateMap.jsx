import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, RotateCcw, Wrench, ZapOff } from 'lucide-react';
import { authFetch } from '../../authFetch';
import './EstateMap.css';

// Each building drawn as a block of flats, so the manager sees where the
// problems are at a glance. buildingStats is analytics summary.buildings.

const load = async (path) => {
  const response = await authFetch(path);
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result?.error?.message || 'Unable to load the estate map.');
  }

  return result.data;
};

// "4C" -> floor 4, flat C. Labels that don't fit go on floor 0.
const splitLabel = (label) => {
  const match = /^(\d+)\s*([A-Za-z]+)$/.exec(label || '');
  return match ? { floor: Number(match[1]), flat: match[2] } : { floor: 0, flat: label };
};

const groupByFloor = (units) => {
  const floors = new Map();

  units.forEach((unit) => {
    const { floor } = splitLabel(unit.label);
    if (!floors.has(floor)) floors.set(floor, []);
    floors.get(floor).push(unit);
  });

  // Top floor first, flats A -> Z
  return [...floors.entries()]
    .sort(([a], [b]) => b - a)
    .map(([floor, list]) => ({
      floor,
      units: list.sort((a, b) =>
        splitLabel(a.label).flat.localeCompare(splitLabel(b.label).flat)
      ),
    }));
};

const buildingStatus = (stats) => {
  if (!stats) return { tone: 'clear', label: 'All clear', Icon: CheckCircle2 };
  if (stats.dangerousOpen > 0) {
    return { tone: 'danger', label: `Danger · ${stats.dangerousOpen}`, Icon: AlertTriangle };
  }
  if (stats.hasOutage) return { tone: 'fault', label: 'Outage', Icon: ZapOff };
  if (stats.openReports > 0) return { tone: 'fault', label: 'Faults reported', Icon: Wrench };
  return { tone: 'clear', label: 'All clear', Icon: CheckCircle2 };
};

const flatSummary = (unit) => {
  if (!unit.openReportCount) return `Flat ${unit.label}: no open reports`;

  const parts = [
    `${unit.openReportCount} open ${unit.openReportCount === 1 ? 'report' : 'reports'}`,
  ];
  if (unit.dangerCount) parts.push(`${unit.dangerCount} possibly dangerous`);
  if (unit.hasOpenRecurrenceAlert) parts.push('repeat fault');

  return `Flat ${unit.label}: ${parts.join(' · ')}`;
};

function EstateMap({ estateId, buildingStats }) {
  const navigate = useNavigate();
  const [buildings, setBuildings] = useState([]);
  const [focusedFlat, setFocusedFlat] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    if (!estateId) return;

    const fetchMap = async () => {
      try {
        const [buildingList, openReports] = await Promise.all([
          load(`/estates/${estateId}/buildings`),
          load(`/reports?estateId=${estateId}&status=REPORTED,ASSIGNED,IN_PROGRESS&pageSize=100`),
        ]);

        // Dangerous open reports per flat
        const dangerByUnit = {};
        openReports.forEach((report) => {
          const unitId = report.location?.unitId;
          if (unitId && report.isPotentiallyDangerous) {
            dangerByUnit[unitId] = (dangerByUnit[unitId] || 0) + 1;
          }
        });

        const withUnits = await Promise.all(
          buildingList.map(async (building) => {
            const units = await load(`/buildings/${building.id}/units`);
            return {
              ...building,
              floors: groupByFloor(
                units.map((unit) => ({ ...unit, dangerCount: dangerByUnit[unit.id] || 0 }))
              ),
            };
          })
        );

        setBuildings(withUnits);
      } catch (err) {
        setError(err.message);
      }
    };

    fetchMap();
  }, [estateId]);

  if (error) return <p className="error-message">{error}</p>;
  if (!buildings.length) return null;

  return (
    <section className="estate-map" aria-labelledby="estate-map-title">
      <div className="estate-map-heading">
        <h2 id="estate-map-title">Estate map</h2>

        <ul className="estate-legend">
          <li><span className="legend-swatch flat-danger" /> Danger</li>
          <li><span className="legend-swatch flat-fault" /> Fault reported</li>
          <li><RotateCcw size={13} aria-hidden="true" /> Repeat fault</li>
          <li><span className="legend-swatch flat-clear" /> All clear</li>
        </ul>
      </div>

      <div className="estate-buildings">
        {buildings.map((building) => {
          const stats = buildingStats?.find((item) => item.buildingId === building.id);
          const status = buildingStatus(stats);
          const detail = focusedFlat[building.id];

          return (
            <article key={building.id} className={`estate-building tone-${status.tone}`}>
              <header className="building-header">
                <h3>{building.name}</h3>
                <span className={`building-status status-${status.tone}`}>
                  <status.Icon size={14} aria-hidden="true" />
                  {status.label}
                </span>
              </header>

              <div className="building-body">
                <div className="building-roof" aria-hidden="true" />

                <div className="building-floors">
                  {building.floors.map(({ floor, units }) => (
                    <div key={floor} className="building-floor">
                      <span className="floor-number" aria-hidden="true">
                        {floor || ''}
                      </span>

                      {units.map((unit) => {
                        const tone = unit.dangerCount
                          ? 'danger'
                          : unit.openReportCount
                            ? 'fault'
                            : 'clear';

                        return (
                          <button
                            key={unit.id}
                            type="button"
                            className={`flat flat-${tone}`}
                            aria-label={flatSummary(unit)}
                            onMouseEnter={() =>
                              setFocusedFlat((current) => ({ ...current, [building.id]: unit }))
                            }
                            onFocus={() =>
                              setFocusedFlat((current) => ({ ...current, [building.id]: unit }))
                            }
                            onMouseLeave={() =>
                              setFocusedFlat((current) => ({ ...current, [building.id]: null }))
                            }
                            onBlur={() =>
                              setFocusedFlat((current) => ({ ...current, [building.id]: null }))
                            }
                            onClick={() => navigate('/manager/reports')}
                          >
                            <span className="flat-label">{splitLabel(unit.label).flat}</span>
                            {unit.hasOpenRecurrenceAlert && (
                              <RotateCcw className="flat-repeat" size={11} aria-hidden="true" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
                <div className="building-ground" aria-hidden="true" />
              </div>

              <p className="building-detail" aria-live="polite">
                {detail
                  ? flatSummary(detail)
                  : stats && stats.openReports > 0
                    ? `${stats.openReports} open ${stats.openReports === 1 ? 'report' : 'reports'} · ${stats.affectedUnits} ${stats.affectedUnits === 1 ? 'flat' : 'flats'} affected`
                    : 'No open reports'}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default EstateMap;
