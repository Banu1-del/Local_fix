import React from 'react';
import Link from 'next/link';
import { Wrench, ShieldCheck, HeartHandshake, MapPin, PhoneCall } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#1b2a32] text-[#f4efe6] border-t border-[#e8dfd1]/20 pt-16 pb-12 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-[#f4efe6]/10">
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#d9532f] text-white flex items-center justify-center font-bold">
                <Wrench className="w-5 h-5" />
              </div>
              <span className="font-heading font-black text-2xl tracking-tight text-white">
                Local<span className="text-[#d9532f]">Fix</span>
              </span>
            </div>
            <p className="text-xs text-[#9cb0bc] leading-relaxed">
              Your neighborhood’s trusted repair network. Connecting local households directly with independent, background-verified artisans and technicians.
            </p>
            <div className="flex items-center gap-2 text-xs text-[#d9532f] font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              100% Direct Booking & Verification
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading font-bold text-sm tracking-wider uppercase text-white mb-4">
              Service Categories
            </h4>
            <ul className="space-y-2.5 text-xs text-[#9cb0bc]">
              <li>
                <Link href="/search?category=Plumbing" className="hover:text-white transition-colors">
                  Plumbing & Pipe Repair
                </Link>
              </li>
              <li>
                <Link href="/search?category=Electrical" className="hover:text-white transition-colors">
                  Electrical Wiring & Fixtures
                </Link>
              </li>
              <li>
                <Link href="/search?category=Cleaning" className="hover:text-white transition-colors">
                  Deep House Cleaning
                </Link>
              </li>
              <li>
                <Link href="/search?category=HVAC" className="hover:text-white transition-colors">
                  AC Repair & HVAC Maintenance
                </Link>
              </li>
              <li>
                <Link href="/search?category=Appliance Repair" className="hover:text-white transition-colors">
                  Appliance Diagnostics
                </Link>
              </li>
            </ul>
          </div>

          {/* For Providers */}
          <div>
            <h4 className="font-heading font-bold text-sm tracking-wider uppercase text-white mb-4">
              For Independent Tradesmen
            </h4>
            <ul className="space-y-2.5 text-xs text-[#9cb0bc]">
              <li>
                <Link href="/register?role=PROVIDER" className="hover:text-white transition-colors">
                  Join as a Local Provider
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Provider Portal Login
                </Link>
              </li>
              <li>
                <span className="text-gray-400">Zero Commission on Direct Jobs</span>
              </li>
              <li>
                <span className="text-gray-400">Instant SMS & In-app Alerts</span>
              </li>
            </ul>
          </div>

          {/* Community Bulletin Note */}
          <div className="bg-[#131f24] rounded-2xl p-5 border border-[#2b3d47] space-y-3">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-bold">
              <HeartHandshake className="w-4 h-4" /> Neighborhood Guarantee
            </div>
            <p className="text-xs text-[#9cb0bc] leading-relaxed">
              Reviews on LocalFix are only unlockable after a completed booking. Real jobs, genuine neighborhood feedback.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-[#9cb0bc] pt-2 border-t border-[#2b3d47]">
              <MapPin className="w-3.5 h-3.5 text-[#d9532f]" /> Serving Bengaluru, Mumbai, Delhi NCR, Hyderabad & Major Indian Cities
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#6d8999] gap-4">
          <p>© {new Date().getFullYear()} LocalFix Platform. Built with care for neighborhood communities.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-white cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-white cursor-pointer transition-colors">Terms of Service</span>
            <span className="hover:text-white cursor-pointer transition-colors">Neighborhood Safety</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
