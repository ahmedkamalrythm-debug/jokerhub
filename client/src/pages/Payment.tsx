import { useState } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CreditCard, Smartphone, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

export default function Payment() {
  const { user } = useAuth();
  const [selectedMethod, setSelectedMethod] = useState<'card' | 'vodafone'>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  
  const createCheckoutMutation = trpc.payment.createCheckout.useMutation();

  const handlePayment = async () => {
    if (!user) {
      toast.error('يرجى تسجيل الدخول أولاً');
      return;
    }

    setIsProcessing(true);
    try {
      const result = await createCheckoutMutation.mutateAsync({
        userId: user.id,
        amount: 10,
        currency: 'USD',
        paymentMethod: selectedMethod,
      });

      if (result.success) {
        toast.success('تم إنشاء طلب الدفع بنجاح!');
        // سيتم فتح صفحة الدفع من Fawry
      }
    } catch (error) {
      toast.error('حدث خطأ في عملية الدفع');
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const paymentMethods = [
    {
      id: 'card',
      name: 'بطاقة ائتمانية',
      icon: CreditCard,
      description: 'Visa, Mastercard',
      color: 'from-blue-500 to-blue-600',
    },
    {
      id: 'vodafone',
      name: 'Vodafone Cash',
      icon: Smartphone,
      description: 'الدفع عبر الهاتف',
      color: 'from-red-500 to-red-600',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-white mb-2">برو جوكر</h1>
          <p className="text-purple-300">ترقية إلى النسخة المدفوعة</p>
        </motion.div>

        {/* Pricing Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <Card className="bg-gradient-to-br from-purple-900/50 to-slate-900/50 border-purple-500/30 p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-white">اشتراك شهري</h2>
                <p className="text-purple-300 mt-1">7 أيام تجريبية مجانية</p>
              </div>
              <div className="text-right">
                <div className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-orange-500">
                  $10
                </div>
                <p className="text-purple-300 text-sm">/شهر</p>
              </div>
            </div>

            {/* Features */}
            <div className="space-y-3 mb-8">
              {[
                'وصول غير محدود للأوامر الذكية',
                'حفظ أوامر غير محدود',
                'مشاركة على جميع المنصات',
                'دعم فني أولوي',
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + index * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
                  <span className="text-white">{feature}</span>
                </motion.div>
              ))}
            </div>

            {/* Trial Info */}
            <div className="bg-blue-500/20 border border-blue-500/30 rounded-lg p-4 mb-8">
              <div className="flex gap-3">
                <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-blue-300 font-semibold">فترة تجريبية مجانية</p>
                  <p className="text-blue-200 text-sm mt-1">
                    جرب جميع المميزات لمدة 7 أيام بدون أي رسوم. سيتم تحصيل الرسوم تلقائياً بعد انتهاء الفترة.
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Payment Methods */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <h3 className="text-white font-semibold mb-4">اختر طريقة الدفع</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {paymentMethods.map((method) => {
              const Icon = method.icon;
              const isSelected = selectedMethod === method.id;

              return (
                <motion.button
                  key={method.id}
                  onClick={() => setSelectedMethod(method.id as 'card' | 'vodafone')}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`relative p-6 rounded-lg border-2 transition-all ${
                    isSelected
                      ? 'border-purple-500 bg-purple-500/20'
                      : 'border-purple-500/30 bg-slate-900/50 hover:border-purple-500/50'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-lg bg-gradient-to-br ${method.color}`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-left">
                      <p className="text-white font-semibold">{method.name}</p>
                      <p className="text-purple-300 text-sm">{method.description}</p>
                    </div>
                  </div>
                  {isSelected && (
                    <motion.div
                      layoutId="selected"
                      className="absolute top-2 right-2 w-3 h-3 bg-green-400 rounded-full"
                    />
                  )}
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Payment Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Button
            onClick={handlePayment}
            disabled={isProcessing}
            className="w-full bg-gradient-to-r from-pink-500 to-orange-500 hover:from-pink-600 hover:to-orange-600 text-white font-bold py-6 rounded-lg text-lg transition-all"
          >
            {isProcessing ? (
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                جاري معالجة الدفع...
              </div>
            ) : (
              `ابدأ الاشتراك - $10/شهر`
            )}
          </Button>
        </motion.div>

        {/* Security Info */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-center text-purple-300 text-sm mt-6"
        >
          🔒 عملية الدفع آمنة وموثوقة عبر Fawry
        </motion.p>
      </div>
    </div>
  );
}
