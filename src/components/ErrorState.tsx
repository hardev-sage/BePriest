export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="panel border-vermillion/40 text-center">
      <p className="font-semibold text-vermillion">Something went astray</p>
      <p className="mt-2 text-sm text-sumi/70">{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-ghost mt-4" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
