'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { LayoutDashboard, MapPin, Calendar, MessageSquare, Users, LogOut, Menu, X, Settings, Palette, FileText, Image, ToggleLeft, Home } from 'lucide-react'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [admin, setAdmin] = useState<any>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [isDesktop, setIsDesktop] = useState(false)
  
  // Check if desktop and always show sidebar on desktop
  useEffect(() => {
    const checkScreenSize = () => {
      const desktop = window.innerWidth >= 1024
      setIsDesktop(desktop)
      if (desktop) {
        setSidebarOpen(true) // Always open on desktop
      }
    }
    checkScreenSize()
    window.addEventListener('resize', checkScreenSize)
    return () => window.removeEventListener('resize', checkScreenSize)
  }, [])

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    // Don't check auth on login page
    if (pathname === '/admin/login') {
      return
    }

    const token = localStorage.getItem('admin_token')
    const adminData = localStorage.getItem('admin_user')

    if (!token || !adminData) {
      router.push('/admin/login')
      return
    }

    setAdmin(JSON.parse(adminData))
  }, [router, pathname])

  const handleLogout = () => {
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_user')
    // Dispatch custom event to update navbar
    window.dispatchEvent(new Event('admin-logout'))
    router.push('/admin/login')
  }

  const navItems = [
    { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/tours', label: 'Tours', icon: MapPin },
    { href: '/admin/bookings', label: 'Bookings', icon: Calendar },
    { href: '/admin/testimonials', label: 'Testimonials', icon: MessageSquare },
    { href: '/admin/contacts', label: 'Contacts', icon: Users },
    { href: '/admin/cms', label: 'Content Manager', icon: FileText },
    { href: '/admin/cms/colors', label: 'Theme Colors', icon: Palette },
    { href: '/admin/cms/media', label: 'Media Library', icon: Image },
    { href: '/admin/cms/gallery', label: 'Gallery', icon: Image },
    { href: '/admin/cms/settings', label: 'Site Settings', icon: Settings },
    { href: '/admin/cms/features', label: 'Features', icon: ToggleLeft },
  ]

  // Don't render layout for login page
  if (pathname === '/admin/login') {
    return <>{children}</>
  }

  if (!mounted || !admin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-primary-50/30 to-ocean-50/30 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      {/* Mobile Sidebar Toggle */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-white/95 via-primary-50/95 to-white/95 dark:from-slate-800/95 dark:via-slate-900/95 dark:to-slate-800/95 backdrop-blur-md border-b border-primary-200/50 dark:border-primary-800/50 shadow-lg p-4 flex items-center justify-between">
        <h1 className="text-xl font-bold font-display bg-gradient-to-r from-primary-600 via-purple-600 to-accent-600 bg-clip-text text-transparent">YEHA Admin</h1>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 rounded-lg bg-gradient-to-br from-primary-100 to-ocean-100 dark:from-slate-700 dark:to-slate-600 hover:from-primary-200 hover:to-ocean-200 transition-all shadow-md"
        >
          {sidebarOpen ? <X className="w-6 h-6 text-primary-600 dark:text-primary-400" /> : <Menu className="w-6 h-6 text-primary-600 dark:text-primary-400" />}
        </button>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <motion.aside
          initial={false}
          animate={{ 
            x: isDesktop ? 0 : (sidebarOpen ? 0 : -300)
          }}
          transition={{ type: 'tween', duration: 0.3 }}
          className={`fixed lg:fixed inset-y-0 left-0 z-40 w-64 bg-gradient-to-b from-white via-primary-50/50 to-white dark:from-slate-800 dark:via-slate-900 dark:to-slate-800 border-r border-primary-200/50 dark:border-primary-800/50 pt-16 lg:pt-0 shadow-xl`}
        >
          <div className="h-full flex flex-col">
            <div className="p-6 border-b border-primary-200/50 dark:border-primary-800/50 bg-gradient-to-r from-primary-500/10 via-purple-500/10 to-accent-500/10">
              <h2 className="text-2xl font-bold font-display bg-gradient-to-r from-primary-600 via-purple-600 to-accent-600 bg-clip-text text-transparent">YEHA Admin</h2>
              <div className="mt-2 flex items-center space-x-2">
                <div className="w-2 h-2 bg-gradient-to-r from-primary-500 to-ocean-500 rounded-full animate-pulse"></div>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                  {admin.username}
                </p>
              </div>
            </div>

            <nav className="flex-1 p-4 space-y-2 overflow-y-auto overscroll-contain">
              <Link
                href="/"
                className="flex items-center space-x-3 px-4 py-3 rounded-lg bg-gradient-to-r from-emerald-500/10 to-teal-500/10 hover:from-emerald-500/20 hover:to-teal-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 hover:border-emerald-300 dark:hover:border-emerald-700 transition-all duration-300 shadow-sm hover:shadow-md mb-4 group"
              >
                <Home className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="font-medium">Return to Home</span>
              </Link>
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 relative group ${
                      isActive
                        ? 'bg-gradient-to-r from-primary-500/20 via-purple-500/20 to-accent-500/20 text-primary-700 dark:text-primary-300 shadow-md border-l-4 border-primary-500'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gradient-to-r hover:from-primary-50 hover:via-purple-50 hover:to-accent-50 dark:hover:from-slate-700 dark:hover:to-slate-600'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? 'text-primary-600 dark:text-primary-400' : 'text-gray-500 dark:text-gray-400 group-hover:text-primary-600 dark:group-hover:text-primary-400'} transition-colors`} />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                )
              })}
            </nav>

            <div className="p-4 border-t border-gray-200 dark:border-slate-700">
              <button
                onClick={handleLogout}
                className="flex items-center space-x-3 px-4 py-3 rounded-lg bg-gradient-to-r from-red-500/10 to-orange-500/10 hover:from-red-500/20 hover:to-orange-500/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800/50 hover:border-red-300 dark:hover:border-red-700 w-full transition-all duration-300 shadow-md hover:shadow-lg group"
              >
                <LogOut className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                <span className="font-medium">Logout</span>
              </button>
            </div>
          </div>
        </motion.aside>

        {/* Main Content */}
        <div className="flex-1 lg:ml-64">
          <main className="p-4 lg:p-8">{children}</main>
        </div>
      </div>
    </div>
  )
}

