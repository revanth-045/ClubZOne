const EmptyState = ({ icon = "◎", title, description, action }) => (
  <div className="surface-card flex flex-col items-center gap-3 px-6 py-16 text-center">
    <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-soft text-2xl text-brand">
      {icon}
    </div>
    <h3 className="text-lg font-semibold text-ink">{title}</h3>
    {description && <p className="max-w-md text-sm text-muted">{description}</p>}
    {action}
  </div>
);

export default EmptyState;
