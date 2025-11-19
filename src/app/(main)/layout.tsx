import Dashboard from "~/app/_components/dashboard/dashboard";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <Dashboard>{children}</Dashboard>;
}

