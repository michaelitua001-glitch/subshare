import React, { useState } from 'react';
import { Bell } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { useToast } from '../context/ToastContext';

const HeaderNotifications: React.FC = () => {
    const { notifications, markRead, markAllRead } = useUser();
    const { addToast } = useToast();
    const [showNotifications, setShowNotifications] = useState(false);

    const unreadNotifications = notifications.filter(n => !n.read).length;

    const handleMarkAllRead = (e: React.MouseEvent) => {
        e.stopPropagation();
        markAllRead();
        addToast('All notifications marked as read', 'info');
    };

    return (
        <div className="relative">
            <button
                onClick={(e) => { e.stopPropagation(); setShowNotifications(!showNotifications); }}
                className={`w-10 h-10 rounded-full bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 relative transition-colors shadow-sm dark:shadow-none ${showNotifications ? 'bg-gray-100 dark:bg-white/10' : ''}`}
            >
                <Bell className="w-5 h-5" />
                {unreadNotifications > 0 && (
                    <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-white dark:border-background-dark"></span>
                )}
            </button>

            {/* Notifications Dropdown */}
            {showNotifications && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)}></div>
                    <div
                        className="absolute right-0 top-12 w-80 bg-white dark:bg-surface rounded-2xl shadow-xl border border-gray-200 dark:border-white/10 p-2 z-50 animate-[fadeIn_0.2s] origin-top-right text-left"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex justify-between items-center p-3 pb-2">
                            <h3 className="font-bold text-sm text-gray-900 dark:text-white">Notifications</h3>
                            {unreadNotifications > 0 && (
                                <button onClick={handleMarkAllRead} className="text-[10px] text-primary hover:underline">Mark all read</button>
                            )}
                        </div>
                        <div className="space-y-1 max-h-64 overflow-y-auto custom-scrollbar">
                            {notifications.length > 0 ? notifications.map((notif) => (
                                <div
                                    key={notif.id}
                                    onClick={() => markRead(notif.id)}
                                    className={`p-3 rounded-xl flex items-start gap-3 hover:bg-gray-50 dark:hover:bg-white/5 cursor-pointer transition-colors ${!notif.read ? 'bg-blue-50/50 dark:bg-blue-500/5' : ''}`}
                                >
                                    <div className={`w-2 h-2 mt-1.5 rounded-full shrink-0 ${!notif.read ? 'bg-primary' : 'bg-gray-300 dark:bg-white/20'}`}></div>
                                    <div>
                                        <p className={`text-xs ${!notif.read ? 'text-gray-900 dark:text-white font-semibold' : 'text-gray-500 dark:text-gray-400'}`}>{notif.text}</p>
                                        <p className="text-[10px] text-gray-400 mt-1">{notif.time}</p>
                                    </div>
                                </div>
                            )) : (
                                <div className="p-4 text-center text-xs text-gray-400">No notifications</div>
                            )}
                        </div>
                        <div className="p-2 border-t border-gray-100 dark:border-white/5 mt-1">
                            <button className="w-full py-2 text-xs font-bold text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">View All History</button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default HeaderNotifications;
