import React from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import { formatDateTime } from '../utils/formatters';

const Notifications = () => {
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useShop();

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-3xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">Notifications</h1>
            <p className="text-sm text-slate-400 mt-1">{unreadCount} unread alert(s)</p>
          </div>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllNotificationsRead} className="flex items-center gap-1.5">
              <CheckCheck size={14} />
              <span>Mark All Read</span>
            </Button>
          )}
        </div>

        {notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="All caught up"
            description="Notifications about orders, low-stock alerts, deliveries, and payouts will appear here."
          />
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => (
              <Card
                key={n._id}
                className={!n.isRead ? 'border-indigo-500/40 bg-indigo-950/10' : ''}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant={n.type === 'inventory' ? 'warning' : 'primary'}>
                        {n.type}
                      </Badge>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">{n.title}</h3>
                      {!n.isRead && <span className="h-2 w-2 rounded-full bg-indigo-400"></span>}
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300">{n.message}</p>
                    <p className="text-xs text-slate-500">{formatDateTime(n.createdAt)}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {n.link && (
                      <Link to={n.link} onClick={() => !n.isRead && markNotificationRead(n._id)}>
                        <Button size="sm" variant="outline">View</Button>
                      </Link>
                    )}
                    {!n.isRead && (
                      <Button size="sm" variant="secondary" onClick={() => markNotificationRead(n._id)}>
                        Read
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Notifications;
