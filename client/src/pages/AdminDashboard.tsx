import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Users, BarChart3, MessageSquare, ChevronLeft, ChevronRight, Trash2, Lock, Unlock } from 'lucide-react';
import { motion } from 'framer-motion';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface User {
  id: number;
  name: string;
  email: string;
  createdAt: string;
  status: 'active' | 'blocked';
  subscription: 'free' | 'premium';
}

interface Stat {
  label: string;
  value: string;
  change: string;
}

const mockUsers: User[] = [
  { id: 1, name: 'أحمد محمد', email: 'ahmed@example.com', createdAt: '2026-01-15', status: 'active', subscription: 'premium' },
  { id: 2, name: 'فاطمة علي', email: 'fatima@example.com', createdAt: '2026-01-20', status: 'active', subscription: 'free' },
  { id: 3, name: 'محمود سالم', email: 'mahmoud@example.com', createdAt: '2026-02-01', status: 'blocked', subscription: 'premium' },
  { id: 4, name: 'نور خالد', email: 'noor@example.com', createdAt: '2026-02-05', status: 'active', subscription: 'free' },
  { id: 5, name: 'سارة يوسف', email: 'sarah@example.com', createdAt: '2026-02-10', status: 'active', subscription: 'premium' },
];

const mockStats: Stat[] = [
  { label: 'إجمالي المستخدمين', value: '1,245', change: '+12% هذا الشهر' },
  { label: 'المستخدمون النشطون', value: '892', change: '+8% هذا الأسبوع' },
  { label: 'الأوامر المرفوعة', value: '5,432', change: '+23% هذا الشهر' },
  { label: 'الإيرادات', value: '$12,450', change: '+15% هذا الشهر' },
];

const userGrowthData = [
  { month: 'يناير', users: 400 },
  { month: 'فبراير', users: 520 },
  { month: 'مارس', users: 680 },
  { month: 'أبريل', users: 850 },
  { month: 'مايو', users: 1050 },
  { month: 'يونيو', users: 1245 },
];

const revenueData = [
  { month: 'يناير', revenue: 2400 },
  { month: 'فبراير', revenue: 3200 },
  { month: 'مارس', revenue: 4100 },
  { month: 'أبريل', revenue: 5200 },
  { month: 'مايو', revenue: 6800 },
  { month: 'يونيو', revenue: 8450 },
];

const subscriptionData = [
  { name: 'مجاني', value: 45 },
  { name: 'مدفوع', value: 55 },
];

const promptsData = [
  { week: 'الأسبوع 1', prompts: 150 },
  { week: 'الأسبوع 2', prompts: 280 },
  { week: 'الأسبوع 3', prompts: 420 },
  { week: 'الأسبوع 4', prompts: 580 },
];

const mockComments = [
  { id: 1, promptId: 1, user: 'أحمد محمد', text: 'أمر رائع جداً', date: '2026-02-10' },
  { id: 2, promptId: 2, user: 'فاطمة علي', text: 'يحتاج إلى تحسين', date: '2026-02-11' },
  { id: 3, promptId: 3, user: 'محمود سالم', text: 'ممتاز!', date: '2026-02-12' },
];

export default function AdminDashboard() {
  const { language } = useLanguage();
  const [currentPage, setCurrentPage] = useState(1);
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [comments, setComments] = useState(mockComments);
  const isArabic = language === 'ar';

  const toggleUserStatus = (id: number) => {
    setUsers(users.map(user => 
      user.id === id 
        ? { ...user, status: user.status === 'active' ? 'blocked' : 'active' }
        : user
    ));
  };

  const deleteUser = (id: number) => {
    setUsers(users.filter(user => user.id !== id));
  };

  const deleteComment = (id: number) => {
    setComments(comments.filter(comment => comment.id !== id));
  };

  const pages = [
    { id: 1, title: isArabic ? 'إدارة المستخدمين' : 'Users Management', icon: Users },
    { id: 2, title: isArabic ? 'الإحصائيات' : 'Analytics', icon: BarChart3 },
    { id: 3, title: isArabic ? 'إدارة الأوامر' : 'Orders Management', icon: MessageSquare },
  ];

  return (
    <div className={`min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8 ${isArabic ? 'rtl' : 'ltr'}`}>
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-pink-500 mb-2">
          {isArabic ? 'لوحة تحكم المشرفين' : 'Admin Dashboard'}
        </h1>
        <p className="text-gray-400">{isArabic ? 'إدارة التطبيق والمستخدمين' : 'Manage the application and users'}</p>
      </motion.div>

      {/* Stats Cards */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
      >
        {mockStats.map((stat, index) => (
          <motion.div
            key={index}
            whileHover={{ scale: 1.05 }}
            className="bg-gradient-to-br from-purple-800 to-purple-900 border border-green-500/30 rounded-xl p-6"
          >
            <p className="text-gray-400 text-sm mb-2">{stat.label}</p>
            <p className="text-3xl font-bold text-green-400 mb-2">{stat.value}</p>
            <p className="text-green-500 text-xs">{stat.change}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Page Tabs */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="flex gap-4 mb-8 overflow-x-auto pb-2"
      >
        {pages.map((page) => {
          const Icon = page.icon;
          return (
            <motion.button
              key={page.id}
              onClick={() => setCurrentPage(page.id)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all whitespace-nowrap ${
                currentPage === page.id
                  ? 'bg-gradient-to-r from-green-500 to-pink-500 text-white shadow-lg shadow-green-500/50'
                  : 'bg-purple-800/50 text-gray-300 border border-purple-700 hover:border-green-500'
              }`}
            >
              <Icon size={20} />
              {page.title}
            </motion.button>
          );
        })}
      </motion.div>

      {/* Content */}
      <motion.div
        key={currentPage}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="bg-purple-900/50 border border-green-500/30 rounded-xl p-8"
      >
        {currentPage === 1 && (
          <div>
            <h2 className="text-2xl font-bold text-green-400 mb-6">{isArabic ? 'إدارة المستخدمين' : 'Users Management'}</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-green-500/30">
                    <th className="text-left py-3 px-4 text-green-400">{isArabic ? 'الاسم' : 'Name'}</th>
                    <th className="text-left py-3 px-4 text-green-400">{isArabic ? 'البريد' : 'Email'}</th>
                    <th className="text-left py-3 px-4 text-green-400">{isArabic ? 'التاريخ' : 'Date'}</th>
                    <th className="text-left py-3 px-4 text-green-400">{isArabic ? 'الحالة' : 'Status'}</th>
                    <th className="text-left py-3 px-4 text-green-400">{isArabic ? 'الإجراءات' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <motion.tr
                      key={user.id}
                      whileHover={{ backgroundColor: 'rgba(34, 197, 94, 0.1)' }}
                      className="border-b border-purple-700/50 hover:bg-green-500/10 transition-colors"
                    >
                      <td className="py-4 px-4 text-white">{user.name}</td>
                      <td className="py-4 px-4 text-gray-300">{user.email}</td>
                      <td className="py-4 px-4 text-gray-400">{user.createdAt}</td>
                      <td className="py-4 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          user.status === 'active'
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-red-500/20 text-red-400'
                        }`}>
                          {user.status === 'active' ? (isArabic ? 'نشط' : 'Active') : (isArabic ? 'محظور' : 'Blocked')}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex gap-2">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => toggleUserStatus(user.id)}
                            className="p-2 bg-blue-500/20 hover:bg-blue-500/40 rounded-lg text-blue-400 transition-colors"
                          >
                            {user.status === 'active' ? <Lock size={18} /> : <Unlock size={18} />}
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => deleteUser(user.id)}
                            className="p-2 bg-red-500/20 hover:bg-red-500/40 rounded-lg text-red-400 transition-colors"
                          >
                            <Trash2 size={18} />
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {currentPage === 2 && (
          <div>
            <h2 className="text-2xl font-bold text-green-400 mb-6">{isArabic ? 'الإحصائيات والرسوم البيانية' : 'Analytics & Charts'}</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="bg-purple-800/50 border border-green-500/30 rounded-lg p-6"
              >
                <h3 className="text-lg font-semibold text-green-400 mb-4">{isArabic ? 'نمو المستخدمين' : 'User Growth'}</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={userGrowthData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#4b5563" />
                    <XAxis dataKey="month" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #10b981' }} />
                    <Legend />
                    <Line type="monotone" dataKey="users" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981' }} />
                  </LineChart>
                </ResponsiveContainer>
              </motion.div>
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="bg-purple-800/50 border border-green-500/30 rounded-lg p-6"
              >
                <h3 className="text-lg font-semibold text-green-400 mb-4">{isArabic ? 'الإيرادات الشهرية' : 'Monthly Revenue'}</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#4b5563" />
                    <XAxis dataKey="month" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #10b981' }} />
                    <Legend />
                    <Bar dataKey="revenue" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </motion.div>
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="bg-purple-800/50 border border-green-500/30 rounded-lg p-6"
              >
                <h3 className="text-lg font-semibold text-green-400 mb-4">{isArabic ? 'توزيع الاشتراكات' : 'Subscription Distribution'}</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={subscriptionData} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: ${value}%`} outerRadius={80} fill="#8884d8" dataKey="value">
                      <Cell fill="#10b981" />
                      <Cell fill="#ec4899" />
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #10b981' }} />
                  </PieChart>
                </ResponsiveContainer>
              </motion.div>
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="bg-purple-800/50 border border-green-500/30 rounded-lg p-6"
              >
                <h3 className="text-lg font-semibold text-green-400 mb-4">{isArabic ? 'الأوامر المرفوعة' : 'Uploaded Prompts'}</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={promptsData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#4b5563" />
                    <XAxis dataKey="week" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #10b981' }} />
                    <Legend />
                    <Bar dataKey="prompts" fill="#ec4899" />
                  </BarChart>
                </ResponsiveContainer>
              </motion.div>
            </div>
          </div>
        )}

        {currentPage === 3 && (
          <div>
            <h2 className="text-2xl font-bold text-green-400 mb-6">{isArabic ? 'إدارة الأوامر والتعليقات' : 'Orders & Comments Management'}</h2>
            
            {/* Tabs for Prompts and Comments */}
            <div className="flex gap-4 mb-6 border-b border-green-500/30">
              <button className="px-4 py-3 text-green-400 border-b-2 border-green-400 font-semibold">
                {isArabic ? 'التعليقات' : 'Comments'}
              </button>
              <button className="px-4 py-3 text-gray-400 hover:text-green-400 transition-colors">
                {isArabic ? 'الأوامر المعلقة' : 'Pending Prompts'}
              </button>
            </div>
            
            {/* Comments Section */}
            <div className="space-y-4">
              {comments.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-400">{isArabic ? 'لا توجد تعليقات' : 'No comments'}</p>
                </div>
              ) : (
                comments.map((comment) => (
                  <motion.div
                    key={comment.id}
                    whileHover={{ scale: 1.02 }}
                    className="bg-purple-800/50 border border-green-500/30 rounded-lg p-6 hover:border-green-400/50 transition-colors"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-green-500 to-pink-500 flex items-center justify-center text-white font-bold">
                            {comment.user.charAt(0)}
                          </div>
                          <div>
                            <p className="text-white font-semibold">{comment.user}</p>
                            <p className="text-gray-500 text-xs">{isArabic ? `على الأمر #${comment.promptId}` : `On Prompt #${comment.promptId}`}</p>
                          </div>
                        </div>
                      </div>
                      <span className="text-gray-500 text-xs whitespace-nowrap">{comment.date}</span>
                    </div>
                    
                    <p className="text-gray-300 mb-4 leading-relaxed">{comment.text}</p>
                    
                    <div className="flex gap-2">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="px-3 py-2 bg-green-500/20 hover:bg-green-500/40 text-green-400 rounded-lg transition-colors text-sm font-medium"
                      >
                        {isArabic ? 'الموافقة' : 'Approve'}
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="px-3 py-2 bg-yellow-500/20 hover:bg-yellow-500/40 text-yellow-400 rounded-lg transition-colors text-sm font-medium"
                      >
                        {isArabic ? 'علم' : 'Flag'}
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => deleteComment(comment.id)}
                        className="px-3 py-2 bg-red-500/20 hover:bg-red-500/40 text-red-400 rounded-lg transition-colors text-sm font-medium"
                      >
                        {isArabic ? 'حذف' : 'Delete'}
                      </motion.button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        )}
      </motion.div>

      {/* Navigation */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="flex justify-between items-center mt-8"
      >
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-pink-500 text-white rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ChevronLeft size={20} />
          {isArabic ? 'السابق' : 'Previous'}
        </motion.button>

        <div className="flex gap-2">
          {pages.map((page) => (
            <motion.button
              key={page.id}
              onClick={() => setCurrentPage(page.id)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`w-10 h-10 rounded-lg font-semibold transition-all ${
                currentPage === page.id
                  ? 'bg-gradient-to-r from-green-500 to-pink-500 text-white'
                  : 'bg-purple-800 text-gray-300 border border-purple-700'
              }`}
            >
              {page.id}
            </motion.button>
          ))}
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setCurrentPage(Math.min(3, currentPage + 1))}
          disabled={currentPage === 3}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-pink-500 text-white rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isArabic ? 'التالي' : 'Next'}
          <ChevronRight size={20} />
        </motion.button>
      </motion.div>
    </div>
  );
}
