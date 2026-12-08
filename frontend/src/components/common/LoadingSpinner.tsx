interface Props {
  text?: string;
}

export default function LoadingSpinner({
  text = "Loading...",
}: Props) {
  return (
    <div className="flex min-h-40 items-center justify-center gap-3">
      <div className="h-6 w-6 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

      <span className="text-sm text-slate-500">
        {text}
      </span>
    </div>
  );
}