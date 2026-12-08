'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Wrench, User, LogOut, LayoutDashboard, Search, Menu, X, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../ui/Button';
import { NotificationDropdown } from './NotificationDropdown';
import { Badge } from '../ui/Badge';

export function Navbar() {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#fbf9f5]/90 backdrop-blur-md border-b border-[#e8dfd1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-[#d9532f] text-white flex items-center justify-center shadow-md transform group-hover:rotate-6 transition-transform">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <span className="font-heading font-black text-2xl tracking-tight text-[#1b2a32]">
                Local<span className="text-[#d9532f]">Fix</span>
              </span>
              <span className="block text-[10px] font-medium tracking-widest uppercase text-gray-500 -mt-1">
                Neighborhood Trust Network
              </span>
            </div>
          </Link>

          {/* Nav Links Desktop */}
          <nav className="hidden md:flex items-center gap-6">
            <Link
              href="/search"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1b2a32] hover:text-[#d9532f] transition-colors"
            >
              <Search className="w-4 h-4" /> Find Repairmen
            </Link>
            <Link
              href="/search?category=Plumbing"
              className="text-sm font-medium text-gray-600 hover:text-[#1b2a32] transition-colors"
            >
              Plumbing
            </Link>
            <Link
              href="/search?category=Electrical"
              className="text-sm font-medium text-gray-600 hover:text-[#1b2a32] transition-colors"
            >
              Electrical
            </Link>
            <Link
              href="/search?category=Cleaning"
              className="text-sm font-medium text-gray-600 hover:text-[#1b2a32] transition-colors"
            >
              Cleaning
            </Link>
            <Link
              href="/search?category=HVAC"
              className="text-sm font-medium text-gray-600 hover:text-[#1b2a32] transition-colors"
            >
              HVAC & AC
            </Link>
          </nav>

          {/* User Auth Section Desktop */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <>
                <NotificationDropdown />

                {user.role === 'PROVIDER' && (
                  <Link href="/dashboard/provider">
                    <Button variant="secondary" size="sm">
                      <LayoutDashboard className="w-4 h-4" /> Provider Hub
                    </Button>
                  </Link>
                )}

                {user.role === 'USER' && (
                  <Link href="/dashboard/user">
                    <Button variant="outline" size="sm">
                      <LayoutDashboard className="w-4 h-4" /> My Bookings
                    </Button>
                  </Link>
                )}

                {user.role === 'ADMIN' && (
                  <Link href="/dashboard/admin">
                    <Button variant="secondary" size="sm" className="bg-amber-800 text-white">
                      <ShieldAlert className="w-4 h-4" /> Admin Console
                    </Button>
                  </Link>
                )}

                {/* Profile Pill */}
                <div className="flex items-center gap-2 pl-2 border-l border-[#e8dfd1]">
                  <div className="w-8 h-8 rounded-full bg-[#f4efe6] text-[#1b2a32] font-bold text-xs flex items-center justify-center border border-[#e8dfd1]">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="text-left">
                    <span className="block text-xs font-bold text-[#1b2a32] leading-none">
                      {user.name}
                    </span>
                    <Badge variant="terracotta" size="sm" className="mt-0.5 text-[9px] py-0 px-1.5">
                      {user.role}
                    </Badge>
                  </div>
                  <button
                    onClick={logout}
                    className="p-1.5 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors ml-1"
                    title="Sign Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm">
                    Log In
                  </Button>
                </Link>
                <Link href="/register?role=PROVIDER">
                  <Button variant="outline" size="sm">
                    Become a Provider
                  </Button>
                </Link>
                <Link href="/register">
                  <Button variant="primary" size="sm">
                    Book a Service
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-2">
            {user && <NotificationDropdown />}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-[#1b2a32] hover:bg-[#f4efe6] rounded-xl"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-[#e8dfd1] px-4 pt-3 pb-6 space-y-4 animate-in slide-in-from-top-2 duration-150">
          <Link
            href="/search"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 text-sm font-bold text-[#1b2a32] py-2 border-b border-gray-100"
          >
            <Search className="w-4 h-4 text-[#d9532f]" /> Search Providers
          </Link>

          {user ? (
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3 p-3 bg-[#fbf9f5] rounded-xl border border-[#e8dfd1]">
                <div className="w-10 h-10 rounded-full bg-[#d9532f] text-white font-bold flex items-center justify-center">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-[#1b2a32]">{user.name}</h4>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </div>
              </div>

              {user.role === 'USER' && (
                <Link
                  href="/dashboard/user"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center w-full py-2.5 bg-[#1b2a32] text-white font-semibold rounded-xl"
                >
                  My Customer Dashboard
                </Link>
              )}

              {user.role === 'PROVIDER' && (
                <Link
                  href="/dashboard/provider"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center w-full py-2.5 bg-[#d9532f] text-white font-semibold rounded-xl"
                >
                  Provider Hub & Requests
                </Link>
              )}

              {user.role === 'ADMIN' && (
                <Link
                  href="/dashboard/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center w-full py-2.5 bg-amber-800 text-white font-semibold rounded-xl"
                >
                  Admin Console
                </Link>
              )}

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="w-full flex items-center justify-center gap-2 py-2 text-sm font-semibold text-rose-600 border border-rose-200 rounded-xl hover:bg-rose-50"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2 pt-2">
              <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="outline" className="w-full">
                  Log In
                </Button>
              </Link>
              <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="primary" className="w-full">
                  Register Account
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
