// A flat's state on the estate model: danger, fault reported or all clear
export const flatTone = (unit) => {
  if (unit.dangerCount) return 'danger';
  if (unit.openReportCount) return 'fault';
  return 'clear';
};
