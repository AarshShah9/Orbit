'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import {
  PencilSquareIcon,
  QrCodeIcon,
  HomeIcon,
  UserGroupIcon,
  UserIcon,
  ShieldExclamationIcon,
  TagIcon,
  FolderIcon,
  EllipsisHorizontalIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import { UserButton } from '@clerk/nextjs'
import { cn } from '~/lib/utils'
import { api } from '~/trpc/react'
import { LoadingSpinner } from '../ui/loading-spinner'

// Main navigation items (shown in both desktop sidebar and mobile bottom nav)
const mainNavigation = [
  { name: 'Profile', href: '/profile', icon: HomeIcon },
  { name: 'Friends', href: '/friends', icon: UserGroupIcon },
  { name: 'QR Code', href: '/qr-code', icon: QrCodeIcon },
  { name: 'Edit Profile', href: '/edit-profile', icon: PencilSquareIcon },
]

// Secondary navigation (shown in desktop sidebar, in "More" menu on mobile)
const secondaryNavigation = [
  { name: 'Setup', href: '/setup', icon: UserIcon },
]

// Full navigation for desktop sidebar
const navigation = [...mainNavigation, ...secondaryNavigation]

const modNavigation = [
  { name: 'Flagged Users', href: '/mod/flagged-users', icon: ShieldExclamationIcon },
  { name: 'Flagged Interests', href: '/mod/flagged-interests', icon: TagIcon },
  { name: 'Flagged Categories', href: '/mod/flagged-subcategories', icon: FolderIcon },
]

const adminNavigation = [
  { name: 'Manage Moderators', href: '/admin/moderators', icon: ShieldExclamationIcon },
  { name: 'Promote Users', href: '/admin/promote-users', icon: UserGroupIcon },
]

export default function Dashboard({ children }: { children?: React.ReactNode }) {
  const pathname = usePathname()
  const [moreMenuOpen, setMoreMenuOpen] = useState(false)
  
  // Fetch user role to determine if mod navigation should be shown
  const { data: roleData, isLoading: isRoleLoading } = api.mod.getCurrentUserRole.useQuery(undefined, {
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: 'always',
  })
  
  const role = roleData?.role
  const isModerator = role === 'MODERATOR'
  const isAdmin = role === 'ADMIN'
  const showModerationNav = isModerator || isAdmin
  const showAdminNav = isAdmin

  // Check if current path is in the "more" menu items
  const isMoreItemActive = [...secondaryNavigation, ...modNavigation, ...adminNavigation].some(
    item => pathname === item.href
  )

  if (isRoleLoading) {
    return (
      <div className="bg-[#181818]">
        <LoadingSpinner message="Loading user role..." />
      </div>
    )
  }

  return (
      <div>
        {/* Static sidebar for desktop */}
        <div className="hidden bg-[#181818] lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-72 lg:flex-col">
          {/* Sidebar component, swap this element with another sidebar if you like */}
          <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-white/10 bg-black/10 px-6">
            <div className="flex h-16 shrink-0 items-center">
              <img
                alt="Orbit Logo"
                src="/orbit-logo.svg"
                className="h-8 w-auto"
              />
              {/* title */}
              <h1 className="text-white text-2xl font-semibold pl-4 pt-1">Orbit</h1>
            </div>
            <nav className="flex flex-1 flex-col">
              <ul role="list" className="flex flex-1 flex-col gap-y-7">
                <li>
                  <ul role="list" className="flex flex-1 flex-col gap-y-7">
                    <li>
                      <ul role="list" className="-mx-2 space-y-1">
                        {navigation.map((item) => {
                          const isActive = pathname === item.href
                          return (
                            <li key={item.name}>
                              <Link
                                href={item.href}
                                className={cn(
                                  isActive
                                    ? 'bg-white/5 text-white'
                                    : 'text-gray-400 hover:bg-white/5 hover:text-white',
                                  'group flex gap-x-3 rounded-md p-2 text-sm/6 font-semibold',
                                )}
                              >
                                <item.icon
                                  aria-hidden="true"
                                  className={cn(
                                    isActive ? 'text-white' : 'text-gray-400 group-hover:text-white',
                                    'size-6 shrink-0',
                                  )}
                                />
                                {item.name}
                              </Link>
                            </li>
                          )
                        })}
                      </ul>
                    </li>
                    {/* Moderator Section */}
                    {showModerationNav && (
                      <li>
                        <div className="text-xs font-semibold text-amber-500 uppercase tracking-wider mb-2">
                          Moderation
                        </div>
                        <ul role="list" className="-mx-2 space-y-1">
                          {modNavigation.map((item) => {
                            const isActive = pathname === item.href
                            return (
                              <li key={item.name}>
                                <Link
                                  href={item.href}
                                  className={cn(
                                    isActive
                                      ? 'bg-amber-500/10 text-amber-400'
                                      : 'text-gray-400 hover:bg-amber-500/5 hover:text-amber-300',
                                    'group flex gap-x-3 rounded-md p-2 text-sm/6 font-semibold',
                                  )}
                                >
                                  <item.icon
                                    aria-hidden="true"
                                    className={cn(
                                      isActive ? 'text-amber-400' : 'text-gray-400 group-hover:text-amber-300',
                                      'size-6 shrink-0',
                                    )}
                                  />
                                  {item.name}
                                </Link>
                              </li>
                            )
                          })}
                        </ul>
                      </li>
                    )}
                    {/* Admin Section */}
                    {showAdminNav && (
                      <li>
                        <div className="text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-2">
                          Admin
                        </div>
                        <ul role="list" className="-mx-2 space-y-1">
                          {adminNavigation.map((item) => {
                            const isActive = pathname === item.href
                            return (
                              <li key={item.name}>
                                <Link
                                  href={item.href}
                                  className={cn(
                                    isActive
                                      ? 'bg-cyan-500/10 text-cyan-300'
                                      : 'text-gray-400 hover:bg-cyan-500/5 hover:text-cyan-200',
                                    'group flex gap-x-3 rounded-md p-2 text-sm/6 font-semibold',
                                  )}
                                >
                                  <item.icon
                                    aria-hidden="true"
                                    className={cn(
                                      isActive ? 'text-cyan-300' : 'text-gray-400 group-hover:text-cyan-200',
                                      'size-6 shrink-0',
                                    )}
                                  />
                                  {item.name}
                                </Link>
                              </li>
                            )
                          })}
                        </ul>
                      </li>
                    )}
                  </ul>
                </li>
                <li className="-mx-6 mt-auto">
                  <div className="flex items-center gap-x-4 px-6 py-3">
                    <UserButton
                      appearance={{
                        elements: {
                          avatarBox: "size-8",
                          userButtonPopoverCard: "bg-gray-900",
                        },
                      }}
                    />
                    {isModerator && (
                      <span className="inline-flex items-center rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-medium text-amber-400">
                        Moderator
                      </span>
                    )}
                    {isAdmin && (
                      <span className="inline-flex items-center rounded-full bg-cyan-500/20 px-2 py-0.5 text-xs font-medium text-cyan-300">
                        Admin
                      </span>
                    )}
                  </div>
                </li>
              </ul>
            </nav>
          </div>
        </div>

        {/* Mobile top bar */}
        <div className="sticky top-0 z-40 flex items-center gap-x-6 bg-[#181818] px-4 py-4 after:pointer-events-none after:absolute after:inset-0 after:border-b after:border-white/10 after:bg-black/10 sm:px-6 lg:hidden">
          <div className="flex-1 text-sm/6 font-semibold text-white">
            Orbit
            {isModerator && (
              <span className="ml-2 inline-flex items-center rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-medium text-amber-400">
                Mod
              </span>
            )}
          </div>
          <UserButton
            appearance={{
              elements: {
                avatarBox: "size-8",
                userButtonPopoverCard: "bg-gray-900",
              },
            }}
          />
        </div>

        {/* Mobile bottom navigation */}
        <nav className="fixed bottom-0 inset-x-0 z-50 bg-[#181818] border-t border-white/10 lg:hidden">
          <div className="flex justify-around items-center px-2 py-3 safe-area-inset-bottom">
            {/* For non-moderators: show all 5 navigation items */}
            {/* For moderators: show 4 main items + More button */}
            {(showModerationNav ? mainNavigation : navigation).map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setMoreMenuOpen(false)}
                  className={cn(
                    'flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg transition-colors min-w-[64px]',
                    isActive
                      ? 'text-white bg-white/10'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  )}
                >
                  <item.icon
                    aria-hidden="true"
                    className={cn(
                      'size-6 shrink-0',
                      isActive ? 'text-white' : 'text-gray-400'
                    )}
                  />
                </Link>
              )
            })}
            {/* More button - only for moderators */}
            {showModerationNav && (
              <button
                onClick={() => setMoreMenuOpen(!moreMenuOpen)}
                className={cn(
                  'flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg transition-colors min-w-[64px]',
                  moreMenuOpen || isMoreItemActive
                    ? 'text-amber-400 bg-amber-500/10'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                )}
              >
                <EllipsisHorizontalIcon
                  aria-hidden="true"
                  className={cn(
                    'size-6 shrink-0 cursor-pointer',
                    moreMenuOpen || isMoreItemActive ? 'text-amber-400' : 'text-gray-400'
                  )}
                />
              </button>
            )}
          </div>
        </nav>

        {/* More menu overlay (mobile) - for moderators and admins */}
        {showModerationNav && moreMenuOpen && (
          <>
            {/* Backdrop */}
            <div 
              className="fixed inset-0 z-40 bg-black/60 lg:hidden"
              onClick={() => setMoreMenuOpen(false)}
            />
            {/* Menu */}
            <div className="fixed bottom-[72px] left-4 right-4 z-50 rounded-xl border border-white/10 bg-[#1a1a1a] p-4 shadow-xl lg:hidden">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-white">More Options</h3>
                <button
                  onClick={() => setMoreMenuOpen(false)}
                  className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-white/10"
                >
                  <XMarkIcon className="size-5" />
                </button>
              </div>
              
              {/* Secondary navigation */}
              <div className="space-y-1">
                {secondaryNavigation.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMoreMenuOpen(false)}
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-white/10 text-white'
                          : 'text-gray-300 hover:bg-white/5 hover:text-white'
                      )}
                    >
                      <item.icon className="size-5" />
                      {item.name}
                    </Link>
                  )
                })}
              </div>

              {/* Moderator section */}
              {showModerationNav && (
                <>
                  <div className="my-3 border-t border-white/10" />
                  <div className="text-xs font-semibold text-amber-500 uppercase tracking-wider mb-2">
                    Moderation
                  </div>
                  <div className="space-y-1">
                    {modNavigation.map((item) => {
                      const isActive = pathname === item.href
                      return (
                        <Link
                          key={item.name}
                          href={item.href}
                          onClick={() => setMoreMenuOpen(false)}
                          className={cn(
                            'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                            isActive
                              ? 'bg-amber-500/10 text-amber-400'
                              : 'text-gray-300 hover:bg-amber-500/5 hover:text-amber-300'
                          )}
                        >
                          <item.icon className="size-5" />
                          {item.name}
                        </Link>
                      )
                    })}
                  </div>
                </>
              )}
              {/* Admin section */}
              {showAdminNav && (
                <>
                  <div className="my-3 border-t border-white/10" />
                  <div className="text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-2">
                    Admin
                  </div>
                  <div className="space-y-1">
                    {adminNavigation.map((item) => {
                      const isActive = pathname === item.href
                      return (
                        <Link
                          key={item.name}
                          href={item.href}
                          onClick={() => setMoreMenuOpen(false)}
                          className={cn(
                            'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                            isActive
                              ? 'bg-cyan-500/10 text-cyan-300'
                              : 'text-gray-300 hover:bg-cyan-500/5 hover:text-cyan-200'
                          )}
                        >
                          <item.icon className="size-5" />
                          {item.name}
                        </Link>
                      )
                    })}
                  </div>
                </>
              )}
            </div>
          </>
        )}

        <main className="py-10 pb-24 lg:pb-10 lg:pl-72 bg-[#0f0f0f] min-h-screen">
          <div className="px-4 sm:px-6 lg:px-8">{children}</div>
        </main>
      </div>
  )
}
