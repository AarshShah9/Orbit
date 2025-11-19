import { LoaderIcon } from "lucide-react";

import { classNames } from "~/app/helpers/styling";

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <LoaderIcon
      role="status"
      aria-label="Loading"
      className={classNames("size-4 animate-spin", className ?? "")}
      {...props}
    />
  );
}

export { Spinner };

