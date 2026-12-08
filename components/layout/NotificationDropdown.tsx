'use client';

import React, { useState, useEffect } from 'react';
import { Bell, Check, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { INotification } from '@/lib/types';

export function NotificationDropdown() {
  const { unreadNotificationsCount, refreshNotifications } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<INotification[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchNotificationsList = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/notifications');
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
      }
    } catch {
      // ignore errors
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchNotificationsList();
    }
  }, [isOpen]);

  const markAsRead = async (id: string) => {
    try {
      await fetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
      refreshNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-[#1b2a32] hover:bg-[#f4efe6] rounded-xl transition-colors focus:outline-none"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5 text-[#1b2a32]" />
        {unreadNotificationsCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#d9532f] text-[10px] font-bold text-white shadow-xs">
            {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setIsOpen(false)}
          />

          <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-[#e8dfd1] z-40 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
            <div className="flex items-center justify-between px-4 py-3 bg-[#fbf9f5] border-b border-[#f4efe6]">
              <h4 className="font-heading font-bold text-sm text-[#1b2a32]">Notifications</h4>
              <span className="text-xs text-gray-500">{notifications.length} recent</span>
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-[#f4efe6]">
              {loading ? (
                <div className="p-6 text-center text-xs text-gray-400">Loading notifications...</div>
              ) : notifications.length === 0 ? (
                <div className="p-6 text-center text-xs text-gray-500">
                  No notifications yet. Activity updates will appear here!
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n._id}
                    className={`p-3.5 transition-colors flex items-start justify-between gap-3 ${
                      !n.read ? 'bg-[#fdf6f3]/60' : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#1b2a32]">{n.title}</span>
                        <span className="text-[10px] text-gray-400">
                          {new Date(n.createdAt).toLocaleDateString([], {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed">{n.message}</p>
                      {n.link && (
                        <Link
                          href={n.link}
                          onClick={() => {
                            markAsRead(n._id);
                            setIsOpen(false);
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#d9532f] hover:underline pt-0.5"
                        >
                          View details <ExternalLink className="w-3 h-3" />
                        </Link>
                      )}
                    </div>
                    {!n.read && (
                      <button
                        onClick={() => markAsRead(n._id)}
                        className="p-1 text-gray-400 hover:text-emerald-600 rounded-full"
                        title="Mark as read"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
