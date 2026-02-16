import { useState, useEffect } from 'react';
import { Bell, X, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Notification {
  id: string;
  type: 'success' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

export function NotificationCenter() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const unreadCount = notifications.filter(n => !n.read).length;

  // محاكاة الإشعارات
  useEffect(() => {
    // إشعار الترحيب
    const welcomeNotification: Notification = {
      id: '1',
      type: 'info',
      title: 'مرحباً بك في Pro Joker',
      message: 'استمتع بـ 7 أيام تجريبية مجانية',
      timestamp: new Date(),
      read: false,
    };

    setNotifications([welcomeNotification]);

    // إشعار بعد 5 ثوان
    const timer = setTimeout(() => {
      const trialNotification: Notification = {
        id: '2',
        type: 'warning',
        title: 'الفترة التجريبية',
        message: 'تنتهي فترتك التجريبية في 6 أيام',
        timestamp: new Date(),
        read: false,
      };
      setNotifications(prev => [trialNotification, ...prev]);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="w-5 h-5 text-green-400" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-yellow-400" />;
      case 'info':
        return <Info className="w-5 h-5 text-blue-400" />;
      default:
        return <Bell className="w-5 h-5 text-purple-400" />;
    }
  };

  return (
    <div className="relative">
      {/* Bell Icon */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors"
      >
        <Bell className="w-6 h-6 text-purple-400" />
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute top-0 right-0 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center"
          >
            {unreadCount}
          </motion.span>
        )}
      </motion.button>

      {/* Notification Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="absolute right-0 mt-2 w-80 bg-slate-900 border border-purple-500/30 rounded-lg shadow-xl z-50"
          >
            {/* Header */}
            <div className="p-4 border-b border-purple-500/30">
              <h3 className="text-white font-semibold">الإشعارات</h3>
            </div>

            {/* Notifications List */}
            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-8 text-center">
                  <Bell className="w-12 h-12 text-purple-400/30 mx-auto mb-2" />
                  <p className="text-purple-300 text-sm">لا توجد إشعارات</p>
                </div>
              ) : (
                <div className="space-y-2 p-2">
                  {notifications.map((notification) => (
                    <motion.div
                      key={notification.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      onClick={() => markAsRead(notification.id)}
                      className={`p-3 rounded-lg cursor-pointer transition-all ${
                        notification.read
                          ? 'bg-slate-800/50'
                          : 'bg-purple-500/20 border border-purple-500/30'
                      } hover:bg-purple-500/30`}
                    >
                      <div className="flex gap-3">
                        {getIcon(notification.type)}
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-semibold text-sm truncate">
                            {notification.title}
                          </p>
                          <p className="text-purple-300 text-xs mt-1 line-clamp-2">
                            {notification.message}
                          </p>
                          <p className="text-purple-400/50 text-xs mt-2">
                            {notification.timestamp.toLocaleTimeString('ar-EG')}
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteNotification(notification.id);
                          }}
                          className="text-purple-400 hover:text-purple-300"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="p-3 border-t border-purple-500/30">
                <button
                  onClick={() => {
                    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
                  }}
                  className="w-full text-center text-purple-400 hover:text-purple-300 text-sm font-semibold"
                >
                  وضع علامة على الكل كمقروء
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default NotificationCenter;
