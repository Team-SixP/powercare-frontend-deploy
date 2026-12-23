import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, RotateCcw, Wrench, ZapOff } from 'lucide-react';
import { authFetch } from '../../authFetch';
import Estate3D from './Estate3D';
import { flatTone } from './flatTone';
import './ManagerDashboard.css';

const load = async (path) => {
  const response = await authFetch(path);
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result?.error?.message || 'Unable to load the estate.');
  }

  return result.data;
};

// "4C" -> floor 4, flat C. Labels that don't fit go on floor 0.
const splitLabel = (label) => {
  const match = /^(\d+)\s*([A-Za-z]+)$/.exec(label || '');
  return match ? { floor: Number(match[1]), flat: match[2] } : { floor: 0, flat: label };
};

// Top floor first, flats A -> Z
const groupByFloor = (units) => {
  const floors = new Map();

  units.forEach((unit) => {
    const { floor } = splitLabel(unit.label);
    if (!floors.has(floor)) floors.set(floor, []);
    floors.get(floor).push(unit);
  });

  return [...floors.entries()]
    .sort(([a], [b]) => b - a)
    .map(([floor, list]) => ({
      floor,
      units: list.sort((a, b) =>
        String(splitLabel(a.label).flat).localeCompare(String(splitLabel(b.label).flat))
      ),
    }));
};

const buildingStatus = (stats) => {
  if (stats?.dangerousOpen > 0) {
    return { tone: 'danger', label: `Danger · ${stats.dangerousOpen}`, Icon: AlertTriangle };
  }
  if (stats?.hasOutage) return { tone: 'fault', label: 'Outage', Icon: ZapOff };
  if (stats?.openReports > 0) return { tone: 'fault', label: 'Faults reported', Icon: Wrench };
  return { tone: 'clear', label: 'All clear', Icon: CheckCircle2 };
};

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

const buildingSummary = (stats) =>
  stats?.openReports > 0
    ? `${plural(stats.openReports, 'open report')} · ${plural(stats.affectedUnits, 'flat')} affected`
    : 'No open reports';

const TONE_LABEL = { danger: 'Danger', fault: 'Fault reported', clear: 'All clear' };

// The most urgent flat, to open the screen on
const firstFlat = (buildings, tone) => {
  for (const building of buildings) {
    for (const floor of building.floors) {
      const unit = floor.units.find((item) => flatTone(item) === tone);
      if (unit) return { unit, building };
    }
  }
  return null;
};

function EstateScreen() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('powercareUser'));
  const estate = user?.estates?.[0];
  const estateId = estate?.id;

  const [buildings, setBuildings] = useState([]);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');
  const [sceneWidth, setSceneWidth] = useState(0);
  const sceneBox = useRef(null);

  useEffect(() => {
    const fetchEstate = async () => {
      try {
        if (!estateId) {
          throw new Error('Your account is not linked to an estate yet.');
        }

        const [summary, buildingList, openReports] = await Promise.all([
          load(`/analytics/summary?estateId=${estateId}`),
          load(`/estates/${estateId}/buildings`),
          load(`/reports?estateId=${estateId}&status=REPORTED,ASSIGNED,IN_PROGRESS&pageSize=100`),
        ]);

        // Possibly dangerous open reports per flat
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
            const stats = summary.buildings?.find((item) => item.buildingId === building.id);

            return {
              id: building.id,
              name: building.name,
              stats,
              status: buildingStatus(stats),
              floors: groupByFloor(
                units.map((unit) => ({ ...unit, dangerCount: dangerByUnit[unit.id] || 0 }))
              ),
            };
          })
        );

        setBuildings(withUnits);
        setSelected(firstFlat(withUnits, 'danger') || firstFlat(withUnits, 'fault'));
      } catch (err) {
        setError(err.message);
      }
    };

    fetchEstate();
  }, [estateId]);

  // The model sizes itself to the space it has
  useEffect(() => {
    const box = sceneBox.current;
    if (!box) return undefined;

    const observer = new ResizeObserver(([entry]) => {
      setSceneWidth(Math.round(entry.contentRect.width));
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, [buildings.length]);

  const unit = selected?.unit;
  const tone = unit ? flatTone(unit) : selected?.building?.status.tone;

  return (
    <div className="manager-dashboard">
      <button
        type="button"
        className="estate-back"
        onClick={() => navigate('/manager/dashboard')}
      >
        ← Back
      </button>

      <header className="estate-screen-header">
        <h1>{estate?.name || 'Your estate'}</h1>
        <p>Every building and flat, with live fault status. Drag to turn the estate, and tap a lit window to see that flat.</p>
      </header>

      {error && <p className="error-message">{error}</p>}

      {buildings.length > 0 && (
        <div className="estate-layout">
          <div className="estate-scene" ref={sceneBox}>
            {sceneWidth > 0 && (
              <Estate3D
                buildings={buildings}
                selectedId={unit?.id}
                width={sceneWidth}
                onSelectFlat={(flat, building) => setSelected({ unit: flat, building })}
              />
            )}
          </div>

          <aside className="estate-panel">
            <ul className="estate-legend-3d" aria-label="Key">
              <li><span className="legend-dot legend-danger" /> Danger</li>
              <li><span className="legend-dot legend-fault" /> Fault reported</li>
              <li><span className="legend-dot legend-clear" /> All clear</li>
            </ul>

            <section className="estate-detail" aria-live="polite">
              {selected ? (
                <>
                  <div className="estate-detail-heading">
                    <h2>
                      {unit
                        ? `Flat ${unit.label} · ${selected.building.name}`
                        : selected.building.name}
                    </h2>
                    <span className={`e3d-tag-status e3d-status-${tone}`}>
                      {unit ? TONE_LABEL[tone] : selected.building.status.label}
                    </span>
                  </div>

                  {unit ? (
                    <>
                      <p>
                        {unit.hasOpenRecurrenceAlert
                          ? 'Repeat fault: this flat keeps reporting problems. Likely a wiring issue worth a full inspection.'
                          : unit.openReportCount
                            ? 'Reported by the resident and being handled.'
                            : 'No open reports for this flat.'}
                      </p>

                      {unit.openReportCount > 0 && (
                        <>
                          <div className="estate-detail-stats">
                            <div>
                              <span>Open reports</span>
                              <strong>{unit.openReportCount}</strong>
                            </div>
                            <div>
                              <span>Possibly dangerous</span>
                              <strong>{unit.dangerCount}</strong>
                            </div>
                          </div>
                          {unit.hasOpenRecurrenceAlert && (
                            <p className="estate-repeat">
                              <RotateCcw size={14} aria-hidden="true" /> Repeat fault alert open
                            </p>
                          )}
                          <button
                            type="button"
                            className="estate-detail-button"
                            onClick={() => navigate('/manager/reports')}
                          >
                            View reports
                          </button>
                        </>
                      )}
                    </>
                  ) : (
                    <p>{buildingSummary(selected.building.stats)}.</p>
                  )}
                </>
              ) : (
                <>
                  <h2>All clear</h2>
                  <p>No open reports anywhere on the estate. Tap a window to look at a flat.</p>
                </>
              )}
            </section>

            <div className="estate-building-list">
              {buildings.map((building) => {
                const { Icon } = building.status;
                return (
                  <button
                    key={building.id}
                    type="button"
                    className="estate-building-row"
                    aria-pressed={!unit && selected?.building?.id === building.id}
                    onClick={() => setSelected({ building })}
                  >
                    <span>
                      <strong>{building.name}</strong>
                      <small>{buildingSummary(building.stats)}</small>
                    </span>
                    <span className={`e3d-tag-status e3d-status-${building.status.tone}`}>
                      <Icon size={12} aria-hidden="true" /> {building.status.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default EstateScreen;
