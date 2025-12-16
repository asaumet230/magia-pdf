'use client';

import { Package, Database, ShoppingBag, TrendingUp } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface StatsCardsProps {
  stats: any;
  loading: boolean;
}

export function StatsCards({ stats, loading }: StatsCardsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-16 bg-gray-200 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const shopifyCount = stats?.byPlatform?.shopify || 0;
  const woocommerceCount = stats?.byPlatform?.woocommerce || 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <StatCard
        icon={<Database className="w-8 h-8 text-sky-700" />}
        title="Sesiones"
        value={stats?.totalSessions || 0}
        bgColor="from-sky-100 via-white to-white"
      />
      <StatCard
        icon={<Package className="w-8 h-8 text-indigo-700" />}
        title="Productos"
        value={stats?.totalProducts || 0}
        bgColor="from-indigo-100 via-white to-white"
      />
      <StatCard
        icon={<ShoppingBag className="w-8 h-8 text-emerald-700" />}
        title="Shopify"
        value={shopifyCount}
        bgColor="from-emerald-100 via-white to-white"
      />
      <StatCard
        icon={<TrendingUp className="w-8 h-8 text-amber-700" />}
        title="WooCommerce"
        value={woocommerceCount}
        bgColor="from-amber-100 via-white to-white"
      />
    </div>
  );
}

function StatCard({ icon, title, value, bgColor }: any) {
  return (
    <Card className="border border-slate-200 bg-white/90 shadow-[0_14px_60px_rgba(59,130,246,0.06)] hover:shadow-[0_18px_70px_rgba(59,130,246,0.08)] transition-shadow rounded-2xl">
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-lg bg-gradient-to-br ${bgColor} shadow-inner`}>{icon}</div>
          <div>
            <p className="text-sm text-slate-600">{title}</p>
            <p className="text-2xl font-semibold text-slate-900">{value.toLocaleString()}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
