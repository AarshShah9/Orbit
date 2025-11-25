import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { 
  UserGroupIcon, 
  QrCodeIcon, 
  RocketLaunchIcon,
  SparklesIcon
} from "@heroicons/react/24/outline";

export default async function HomePage() {
  const user = await currentUser();

  // If user is authenticated, redirect to their profile
  if (user) {
    redirect("/profile");
  }

  // Landing page for unauthenticated users
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#030014]">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-[#030014] to-[#030014]" />
      <div className="absolute -left-[10%] top-[20%] h-[500px] w-[500px] rounded-full bg-purple-500/10 blur-[100px]" />
      <div className="absolute -right-[10%] top-[10%] h-[500px] w-[500px] rounded-full bg-indigo-500/10 blur-[100px]" />
      
      <main className="container mx-auto relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-16">
        <div className="flex max-w-5xl flex-col items-center gap-16 text-center">
          
          {/* Hero Section */}
          <div className="space-y-8">
            <div className="inline-flex items-center rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-sm font-medium text-indigo-300 backdrop-blur-sm">
              <SparklesIcon className="mr-2 h-4 w-4" />
              <span>The Future of Networking</span>
            </div>
            
            <h1 className="bg-gradient-to-b from-white via-white/90 to-white/70 bg-clip-text text-6xl font-bold tracking-tight text-transparent sm:text-8xl">
              Welcome to <span className="text-indigo-500">Orbit</span>
            </h1>
            
            <p className="mx-auto max-w-2xl text-xl text-gray-400 sm:text-2xl">
              Connect, share, and traverse your professional universe with ease.
              Your network, reimagined for the modern explorer.
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid w-full gap-6 sm:grid-cols-3">
            <FeatureCard 
              icon={UserGroupIcon}
              title="Connect"
              description="Build meaningful constellations of connections with like-minded pioneers."
            />
            <FeatureCard 
              icon={QrCodeIcon}
              title="Share"
              description="Beam your profile instantly to others using our advanced QR technology."
            />
            <FeatureCard 
              icon={RocketLaunchIcon}
              title="Grow"
              description="Launch your career to new heights and discover infinite opportunities."
            />
          </div>

          {/* CTA Buttons */}
          <div className="flex w-full flex-col gap-4 sm:w-auto sm:flex-row">
            <Link
              href="/sign-up"
              className="group relative inline-flex items-center justify-center overflow-hidden rounded-lg bg-indigo-600 px-8 py-4 font-semibold text-white transition-all duration-300 hover:bg-indigo-700 hover:shadow-[0_0_20px_rgba(79,70,229,0.5)]"
            >
              <span className="mr-2">Start Your Journey</span>
              <RocketLaunchIcon className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/sign-in"
              className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/5 px-8 py-4 font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/10"
            >
              Sign In
            </Link>
          </div>
        </div>
      </main>

      {/* Footer-like decorative element */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function FeatureCard({ icon: Icon, title, description }: { icon: any, title: string, description: string }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-8 text-left backdrop-blur-sm transition-all hover:border-indigo-500/50 hover:bg-white/10">
      <div className="mb-4 inline-block rounded-lg bg-indigo-500/20 p-3 text-indigo-400">
        <Icon className="h-8 w-8" />
      </div>
      <h3 className="mb-2 text-xl font-semibold text-white">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </div>
  );
}
