
function PriorityBadge({ priority = 'Medium' }) {
  const normalizedPriority = ['Low', 'Medium', 'High'].includes(priority)
    ? priority
    : 'Medium';

  return (
    <span
      className={`priority-badge priority-${normalizedPriority.toLowerCase()}`}
    >
      {normalizedPriority}
    </span>
  );
}

export default PriorityBadge;
