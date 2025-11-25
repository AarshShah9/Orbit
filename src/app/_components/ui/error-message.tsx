export function ErrorMessage({ 
  message = "Something went wrong", 
  details,
  className = "min-h-[calc(100vh-8rem)]"
}: { 
  message?: string; 
  details?: string;
  className?: string;
}) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div className="space-y-4 text-center">
        <p className="text-red-400">{message}</p>
        {details && <p className="text-sm text-gray-400">{details}</p>}
      </div>
    </div>
  );
}

