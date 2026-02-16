import { useState, useEffect } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CheckCircle2, AlertCircle, Download, Calendar, DollarSign } from 'lucide-react';
import { motion } from 'framer-motion';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';
import { useLocation } from 'wouter';

export default function Subscriptions() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<'subscription' | 'invoices'>('subscription');

  const subscriptionQuery = trpc.subscription.getStatus.useQuery(undefined, {
    enabled: !!user,
  });

  const invoicesQuery = trpc.invoices.list.useQuery(undefined, {
    enabled: !!user,
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <Card className="bg-slate-900/50 border-purple-500/30 p-8 text-center">
          <p className="text-white mb-4">يرجى تسجيل الدخول أولاً</p>
          <Button
            onClick={() => setLocation('/auth')}
            className="bg-gradient-to-r from-pink-500 to-orange-500"
          >
            تسجيل الدخول
          </Button>
        </Card>
      </div>
    );
  }

  const subscription = subscriptionQuery.data?.subscription;
  const isActive = subscriptionQuery.data?.isActive;
  const invoices = invoicesQuery.data || [];

  const trialDaysRemaining = subscription
    ? Math.max(0, Math.ceil((new Date(subscription.trialEndDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-white mb-2">لوحة تحكم الاشتراك</h1>
          <p className="text-purple-300">إدارة اشتراكك والفواتير</p>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8">
          {(['subscription', 'invoices'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                activeTab === tab
                  ? 'bg-gradient-to-r from-pink-500 to-orange-500 text-white'
                  : 'bg-slate-800 text-purple-300 hover:bg-slate-700'
              }`}
            >
              {tab === 'subscription' ? 'الاشتراك' : 'الفواتير'}
            </button>
          ))}
        </div>

        {/* Subscription Tab */}
        {activeTab === 'subscription' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Status Card */}
            <Card className="bg-gradient-to-br from-purple-900/50 to-slate-900/50 border-purple-500/30 p-8">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-2">حالة الاشتراك</h2>
                  <div className="flex items-center gap-2">
                    {isActive ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-green-400" />
                        <span className="text-green-400 font-semibold">نشط</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-5 h-5 text-yellow-400" />
                        <span className="text-yellow-400 font-semibold">في فترة تجريبية</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-purple-300 text-sm mb-1">السعر الشهري</p>
                  <p className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-orange-500">
                    $10
                  </p>
                </div>
              </div>

              {/* Trial Info */}
              {!isActive && trialDaysRemaining > 0 && (
                <div className="bg-blue-500/20 border border-blue-500/30 rounded-lg p-4 mb-6">
                  <div className="flex gap-3">
                    <Calendar className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-blue-300 font-semibold">فترة تجريبية مجانية</p>
                      <p className="text-blue-200 text-sm mt-1">
                        {trialDaysRemaining} أيام متبقية من الفترة التجريبية
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Features */}
              <div className="space-y-3 mb-8">
                {[
                  'وصول غير محدود للأوامر الذكية',
                  'حفظ أوامر غير محدود',
                  'مشاركة على جميع المنصات',
                  'دعم فني أولوي',
                ].map((feature, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
                    <span className="text-white">{feature}</span>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <Button className="flex-1 bg-gradient-to-r from-pink-500 to-orange-500 hover:from-pink-600 hover:to-orange-600 text-white font-bold">
                  تجديد الاشتراك
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 border-purple-500/30 text-purple-300 hover:bg-purple-500/10"
                >
                  إلغاء الاشتراك
                </Button>
              </div>
            </Card>

            {/* Billing Info */}
            <Card className="bg-slate-900/50 border-purple-500/30 p-6">
              <h3 className="text-white font-semibold mb-4">معلومات الفواتير</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-purple-300">تاريخ البداية:</span>
                  <span className="text-white">
                    {subscription ? new Date(subscription.subscriptionStartDate || subscription.trialStartDate).toLocaleDateString('ar-EG') : '-'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-300">تاريخ التجديد التالي:</span>
                  <span className="text-white">
                    {subscription ? new Date(subscription.trialEndDate).toLocaleDateString('ar-EG') : '-'}
                  </span>
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Invoices Tab */}
        {activeTab === 'invoices' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {invoices.length === 0 ? (
              <Card className="bg-slate-900/50 border-purple-500/30 p-8 text-center">
                <p className="text-purple-300">لا توجد فواتير حتى الآن</p>
              </Card>
            ) : (
              invoices.map((invoice, index) => (
                <motion.div
                  key={invoice.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="bg-slate-900/50 border-purple-500/30 p-6 hover:border-purple-500/50 transition-all">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-gradient-to-br from-pink-500 to-orange-500 rounded-lg">
                          <DollarSign className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <p className="text-white font-semibold">
                            الفاتورة #{invoice.id}
                          </p>
                          <p className="text-purple-300 text-sm">
                            {new Date(invoice.createdAt).toLocaleDateString('ar-EG')}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-white font-bold">
                          ${(invoice.amount / 100).toFixed(2)}
                        </p>
                        <p className={`text-sm font-semibold ${
                          invoice.status === 'paid' ? 'text-green-400' : 'text-yellow-400'
                        }`}>
                          {invoice.status === 'paid' ? 'مدفوعة' : 'قيد الانتظار'}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <Button
                        variant="outline"
                        className="flex-1 border-purple-500/30 text-purple-300 hover:bg-purple-500/10 flex items-center justify-center gap-2"
                      >
                        <Download className="w-4 h-4" />
                        تحميل الفاتورة
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              ))
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
