// Same names as the backend
export const categories = [
  { label: 'No power', value: 'NO_POWER' },
  { label: 'Partial power', value: 'PARTIAL_POWER' },
  { label: 'Voltage fluctuation', value: 'VOLTAGE_FLUCTUATION' },
  { label: 'Socket', value: 'SOCKET' },
  { label: 'Lighting', value: 'LIGHTING' },
  { label: 'Switch', value: 'SWITCH' },
  { label: 'Breaker keeps tripping', value: 'BREAKER_TRIPPING' },
  { label: 'Meter', value: 'METER' },
  { label: 'Wiring', value: 'WIRING' },
  { label: 'Sparks or smoke', value: 'SPARKS_OR_SMOKE' },
  { label: 'Other', value: 'OTHER' },
];

// Turns a backend code into normal text, e.g. IN_PROGRESS becomes "In progress"
export const showLabel = (value) => {
  if (!value) return '';

  const category = categories.find((item) => item.value === value);
  if (category) return category.label;

  const text = value.replaceAll('_', ' ').toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
};
