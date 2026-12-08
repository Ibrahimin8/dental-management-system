interface Props {
  title: string;
  message?: string;
}

export default function EmptyState({
  title,
  message,
}: Props) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <div className="mx-auto mb-3 text-4xl">
        📋
      </div>

      <h3 className="font-semibold text-slate-800">
        {title}
      </h3>

      {message && (
        <p className="mt-1 text-sm text-slate-500">
          {message}
        </p>
      )}
    </div>
  );
}