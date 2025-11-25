export function LoadingSpinner({ 
  message = "Loading...", 
  className = "min-h-[calc(100vh-8rem)]" 
}: { 
  message?: string;
  className?: string;
}) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div className="space-y-4 text-center">
        <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-indigo-600 border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]" />
        <p className="text-gray-400">{message}</p>
      </div>
    </div>
  );
}

