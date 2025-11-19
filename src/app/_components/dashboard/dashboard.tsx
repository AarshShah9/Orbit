'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import {
  PencilSquareIcon,
  QrCodeIcon,
  HomeIcon,
  UserGroupIcon,
  UserIcon,
} from '@heroicons/react/24/outline'
import { classNames } from '~/app/helpers/styling'

const navigation = [
  { name: 'Profile', href: '/profile', icon: HomeIcon },
  { name: 'Friends', href: '/friends', icon: UserGroupIcon },
  { name: 'QR Code', href: '/qr-code', icon: QrCodeIcon },
  { name: 'Edit Profile', href: '/edit-profile', icon: PencilSquareIcon },
  { name: 'Setup', href: '/setup', icon: UserIcon },
]

export default function Dashboard({ children }: { children?: React.ReactNode }) {
  const pathname = usePathname()
  return (
      <div>
        {/* Static sidebar for desktop */}
        <div className="hidden bg-[#181818] lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-72 lg:flex-col">
          {/* Sidebar component, swap this element with another sidebar if you like */}
          <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-white/10 bg-black/10 px-6">
            <div className="flex h-16 shrink-0 items-center">
              <img
                alt="Your Company"
                src="https://tailwindcss.com/plus-assets/img/logos/mark.svg?color=indigo&shade=500"
                className="h-8 w-auto"
              />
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
                                className={classNames(
                                  isActive
                                    ? 'bg-white/5 text-white'
                                    : 'text-gray-400 hover:bg-white/5 hover:text-white',
                                  'group flex gap-x-3 rounded-md p-2 text-sm/6 font-semibold',
                                )}
                              >
                                <item.icon
                                  aria-hidden="true"
                                  className={classNames(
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
                  </ul>
                </li>
                <li className="-mx-6 mt-auto">
                  <a
                    href="#"
                    className="flex items-center gap-x-4 px-6 py-3 text-sm/6 font-semibold text-white hover:bg-white/5"
                  >
                    <img
                      alt=""
                      src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                      className="size-8 rounded-full bg-gray-800 outline -outline-offset-1 outline-white/10"
                    />
                    <span className="sr-only">Your profile</span>
                    <span aria-hidden="true">Tom Cook</span>
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </div>

        {/* Mobile top bar */}
        <div className="sticky top-0 z-40 flex items-center gap-x-6 bg-[#181818] px-4 py-4 after:pointer-events-none after:absolute after:inset-0 after:border-b after:border-white/10 after:bg-black/10 sm:px-6 lg:hidden">
          <div className="flex-1 text-sm/6 font-semibold text-white">Orbit</div>
          <a href="#">
            <span className="sr-only">Your profile</span>
            <img
              alt=""
              src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
              className="size-8 rounded-full bg-gray-800 outline -outline-offset-1 outline-white/10"
            />
          </a>
        </div>

        {/* Mobile bottom navigation */}
        <nav className="fixed bottom-0 inset-x-0 z-50 bg-[#181818] border-t border-white/10 lg:hidden">
          <div className="flex justify-around items-center px-2 py-3 safe-area-inset-bottom">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={classNames(
                    'flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg transition-colors min-w-[64px]',
                    isActive
                      ? 'text-white bg-white/10'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  )}
                >
                  <item.icon
                    aria-hidden="true"
                    className={classNames(
                      'size-6 shrink-0',
                      isActive ? 'text-white' : 'text-gray-400'
                    )}
                  />
                </Link>
              )
            })}
          </div>
        </nav>

        <main className="py-10 pb-24 lg:pb-10 lg:pl-72 bg-[#0f0f0f] min-h-screen">
          <div className="px-4 sm:px-6 lg:px-8">{children}</div>
        </main>
      </div>
  )
}
