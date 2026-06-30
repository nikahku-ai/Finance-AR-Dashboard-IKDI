import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { 
  TrendingUp, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  FileText, 
  Briefcase, 
  Sparkles, 
  ArrowUpRight, 
  Users, 
  Coins, 
  ArrowRight,
  ShieldAlert,
  ChevronRight
} from 'lucide-react';

export default function ExecutiveDashboard({ onNavigate }: { onNavigate: (screen: string) => void }) {
  const { invoices, salesOrders, payments, customers, salesPerformances, getKPIs } = useFinance();
  const kpis = getKPIs();
  const [insightQuery, setInsightQuery] = useState('');
  const [aiAnswers, setAiAnswers] = useState<Array<{ q: string; a: string; date: string }>>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // Formatting utility
  const formatIDR = (num: number) => {
    return 'Rp ' + num.toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  };

  // 1. Calculate Aging Brackets
  const todayStr = '2026-06-30';
  const calculateAging = () => {
    let current = 0; // <30 days
    let mid = 0;     // 30-60 days
    let long = 0;    // 60-90 days
    let critical = 0; // >90 days

    invoices.forEach(inv => {
      if (inv.outstandingAmount <= 0) return;
      
      const invDate = new Date(inv.invoiceDate);
      const today = new Date(todayStr);
      const diffTime = Math.abs(today.getTime() - invDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays <= 30) {
        current += inv.outstandingAmount;
      } else if (diffDays <= 60) {
        mid += inv.outstandingAmount;
      } else if (diffDays <= 90) {
        long += inv.outstandingAmount;
      } else {
        critical += inv.outstandingAmount;
      }
    });

    return { current, mid, long, critical };
  };

  const aging = calculateAging();
  const totalAging = aging.current + aging.mid + aging.long + aging.critical;

  // Calculate percentage helper
  const getPercent = (val: number) => {
    return totalAging > 0 ? Math.round((val / totalAging) * 100) : 0;
  };

  // 2. Generate Real-time AI Strategic Advisory Insights
  const generateDynamicInsights = () => {
    const insights = [];
    const overdueInvoices = invoices.filter(i => i.status === 'Overdue');
    const topDebtor = customers.reduce((top, cur) => {
      const curOutstanding = invoices
        .filter(i => i.customerId === cur.id)
        .reduce((sum, i) => sum + i.outstandingAmount, 0);
      return curOutstanding > top.amount ? { name: cur.name, amount: curOutstanding } : top;
    }, { name: '-', amount: 0 });

    if (kpis.overdueAR > 0) {
      insights.push({
        type: 'risk',
        title: 'Risiko Piutang Overdue Terdeteksi',
        desc: `Terdapat tagihan jatuh tempo senilai ${formatIDR(kpis.overdueAR)} (${overdueInvoices.length} invoice). Prioritaskan penagihan ke ${topDebtor.name} dengan total outstanding tertinggi sebesar ${formatIDR(topDebtor.amount)}.`,
        action: 'Kirim WA Reminder'
      });
    }

    if (kpis.collectionRate < 75) {
      insights.push({
        type: 'performance',
        title: 'Rasio Efektivitas Penagihan (Collection Rate) Rendah',
        desc: `Collection Rate berada di angka ${kpis.collectionRate.toFixed(1)}% (Target standar industri: >85%). Direkomendasikan melakukan review limit kredit atau mengenakan denda keterlambatan 0.1% sesuai regulasi IKDI.`,
        action: 'Review Limit Kredit'
      });
    } else {
      insights.push({
        type: 'success',
        title: 'Kinerja Arus Kas Sehat',
        desc: `Efektivitas penagihan mencapai tingkat yang sangat baik (${kpis.collectionRate.toFixed(1)}%). Manajemen piutang berhasil mengamankan sirkulasi modal kerja manufaktur kemasan secara optimal.`,
        action: 'Pertahankan Kebijakan'
      });
    }

    // Checking Sales Order DP gaps
    const dpSOs = salesOrders.filter(so => so.status === 'DP');
    if (dpSOs.length > 0) {
      insights.push({
        type: 'opportunity',
        title: 'Optimasi Down Payment Produksi',
        desc: `Ada ${dpSOs.length} Sales Order berstatus Down Payment (DP). Tagih pelunasan parsial sesuai progres cetakan kemasan untuk menjaga ketersediaan bahan baku kertas karton corrugated.`,
        action: 'Follow-Up Produksi'
      });
    }

    return insights;
  };

  const dynamicInsights = generateDynamicInsights();

  // Handling Custom AI Query
  const handleQuerySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!insightQuery.trim()) return;

    setIsGenerating(true);
    
    // Simulate smart business analyzer
    setTimeout(() => {
      let answer = '';
      const q = insightQuery.toLowerCase();
      
      if (q.includes('indofood') || q.includes('indomie')) {
        const indofoodInv = invoices.filter(i => i.customerName.includes('Indofood'));
        const total = indofoodInv.reduce((sum, i) => sum + i.totalAmount, 0);
        const outstanding = indofoodInv.reduce((sum, i) => sum + i.outstandingAmount, 0);
        answer = `Berdasarkan audit real-time, PT Indofood Sukses Makmur Tbk memiliki riwayat transaksi yang sangat sehat. Dari total tagihan ${formatIDR(total)}, saat ini outstanding mereka adalah ${formatIDR(outstanding)} (0% Overdue). Pembayaran terakhir senilai ${formatIDR(450000000)} dilakukan lunas via Transfer BCA. Rekomendasi: tingkatkan limit kredit hingga Rp 3 Miliar untuk kontrak corrugated box kuartal berikutnya.`;
      } else if (q.includes('overdue') || q.includes('jatuh tempo') || q.includes('macet')) {
        const overdueList = invoices.filter(i => i.status === 'Overdue');
        const detailStr = overdueList.map(i => `${i.invoiceNumber} (${i.customerName} - ${formatIDR(i.outstandingAmount)})`).join(', ');
        answer = `Analisis Kritis Overdue AR: Saat ini terdapat piutang macet senilai ${formatIDR(kpis.overdueAR)}. Risiko terbesar ada di ${detailStr}. Langkah mitigasi: (1) Bekukan sementara pengiriman pesanan karton baru, (2) Kirimkan Surat Peringatan (SP-1) otomatis, (3) Tugaskan sales person penanggung jawab untuk penagihan langsung (door-to-door).`;
      } else if (q.includes('target') || q.includes('sales') || q.includes('kinerja')) {
        answer = `Review Performa Sales AR: Total target penagihan bulan ini adalah Rp 2.6 Miliar. Realisasi saat ini baru mencapai ${formatIDR(kpis.totalCollection)}. Budi Santoso memimpin performa dengan realisasi 75% dari targetnya. Siska Amelia memiliki outstanding tertinggi yang harus dikejar senilai ${formatIDR(120000000)}.`;
      } else {
        answer = `Analisis IKDI Finance: Total piutang terutang saat ini ${formatIDR(kpis.totalAR)} dengan status jatuh tempo hari ini sebesar ${formatIDR(kpis.dueToday)}. Kondisi keuangan operasional dinilai stabil dengan tingkat kolektibilitas ${kpis.collectionRate.toFixed(1)}%. Direkomendasikan untuk menekan piutang overdue (<30 hari) agar menjaga rasio kecukupan modal kerja manufaktur.`;
      }

      setAiAnswers(prev => [
        { q: insightQuery, a: answer, date: new Date().toLocaleTimeString('id-ID') },
        ...prev
      ]);
      setInsightQuery('');
      setIsGenerating(false);
    }, 800);
  };

  return (
    <div className="space-y-4">
      {/* Welcome Board & Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center pb-3 border-b border-slate-100 dark:border-slate-800 gap-3">
        <div>
          <h1 className="text-lg md:text-xl font-display font-bold text-gray-900 dark:text-white">
            Dashboard Utama & Analisis Piutang (AR)
          </h1>
          <p className="text-xs text-gray-500">
            Pemantauan real-time sirkulasi piutang dan penagihan PT Inovasi Kemasan Digital Indonesia (IKDI)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="bg-slate-50 dark:bg-slate-800/85 border border-slate-200/60 dark:border-slate-700 text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded font-mono text-[10px]">
            Data per: <strong>30 Juni 2026</strong>
          </span>
          <span className="bg-brand-navy/5 text-brand-navy dark:bg-slate-800 border border-brand-navy/10 text-[10px] px-2.5 py-1 rounded font-semibold dark:text-brand-orange">
            Total Pelanggan: <strong>{customers.length}</strong>
          </span>
          <span className="bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400 border border-green-100 dark:border-green-800 text-[10px] px-2.5 py-1 rounded font-semibold">
            Collection Rate: <strong>{kpis.collectionRate.toFixed(1)}%</strong>
          </span>
        </div>
      </div>

      {/* KPI Metrics Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {/* KPI 1: Total Piutang Outstanding */}
        <div className="ikdi-card p-3.5 bg-white flex flex-col justify-between" id="kpi-total-ar">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Piutang AR</p>
              <h3 className="text-base font-bold text-gray-900 mt-0.5 font-mono tracking-tight">
                {formatIDR(kpis.totalAR)}
              </h3>
            </div>
            <div className="p-1.5 bg-blue-50 text-blue-600 rounded">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5 flex items-center text-[11px] text-gray-400">
            <span className="text-blue-600 font-semibold flex items-center mr-1">
              {invoices.filter(i => i.outstandingAmount > 0).length} Invoice Aktif
            </span>
            <span>unpaid</span>
          </div>
        </div>

        {/* KPI 2: Total Collection / Realisasi */}
        <div className="ikdi-card p-3.5 bg-white flex flex-col justify-between" id="kpi-collection">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Realisasi Penagihan</p>
              <h3 className="text-base font-bold text-green-600 mt-0.5 font-mono tracking-tight">
                {formatIDR(kpis.totalCollection)}
              </h3>
            </div>
            <div className="p-1.5 bg-green-50 text-green-600 rounded">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5 flex items-center text-[11px]">
            <span className="text-green-600 font-semibold mr-1 flex items-center">
              <TrendingUp className="w-3 h-3 mr-0.5" />
              {kpis.collectionRate.toFixed(1)}%
            </span>
            <span className="text-gray-400">Bulan Ini</span>
          </div>
        </div>

        {/* KPI 3: Due Today */}
        <div className="ikdi-card p-3.5 bg-white flex flex-col justify-between" id="kpi-due-today">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Jatuh Tempo Hari Ini</p>
              <h3 className="text-base font-bold text-brand-orange mt-0.5 font-mono tracking-tight">
                {formatIDR(kpis.dueToday)}
              </h3>
            </div>
            <div className="p-1.5 bg-orange-50 text-brand-orange rounded">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5 flex items-center text-[11px] text-gray-400">
            <span className="text-brand-orange font-semibold mr-1">
              {invoices.filter(i => i.dueDate === '2026-06-30' && i.outstandingAmount > 0).length} Invoice
            </span>
            <span>hari ini</span>
          </div>
        </div>

        {/* KPI 4: Overdue Piutang */}
        <div className="ikdi-card p-3.5 bg-white flex flex-col justify-between" id="kpi-overdue">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Overdue (Macet)</p>
              <h3 className="text-base font-bold text-red-600 mt-0.5 font-mono tracking-tight">
                {formatIDR(kpis.overdueAR)}
              </h3>
            </div>
            <div className="p-1.5 bg-red-50 text-red-500 rounded">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5 flex items-center text-[11px]">
            <span className="text-red-600 font-semibold mr-1">
              {((kpis.overdueAR / (kpis.totalAR || 1)) * 100).toFixed(0)}%
            </span>
            <span className="text-gray-400">dari total piutang</span>
          </div>
        </div>

        {/* KPI 5: Outstanding Sales Order */}
        <div className="ikdi-card p-3.5 bg-white flex flex-col justify-between" id="kpi-outstanding-so">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Outstanding SO</p>
              <h3 className="text-base font-bold text-gray-700 mt-0.5 font-mono tracking-tight">
                {formatIDR(kpis.outstandingSO)}
              </h3>
            </div>
            <div className="p-1.5 bg-slate-100 text-slate-600 rounded">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5 flex items-center text-[11px] text-gray-400">
            <span className="text-slate-700 font-semibold mr-1">
              {salesOrders.filter(so => so.status !== 'Paid').length} Kontrak SO
            </span>
            <span>produksi</span>
          </div>
        </div>
      </div>

      {/* Main Charts Block */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        
        {/* Chart Column 1: Collection & AR Trend (Custom Vector SVG Graphic) */}
        <div className="ikdi-card p-4 bg-white lg:col-span-2 flex flex-col justify-between" id="chart-ar-collection">
          <div>
            <div className="flex justify-between items-center mb-3">
              <div>
                <h3 className="text-sm font-display font-semibold text-gray-900">
                  Grafik Koleksi & Outstanding AR Per Sales
                </h3>
                <p className="text-[11px] text-gray-400">Visualisasi realisasi penagihan vs piutang tersisa bulan ini</p>
              </div>
              <div className="flex items-center space-x-2 text-[10px]">
                <span className="flex items-center text-gray-600">
                  <span className="w-2.5 h-2.5 bg-brand-navy rounded-full mr-1 inline-block"></span>
                  Realisasi Penagihan
                </span>
                <span className="flex items-center text-gray-600">
                  <span className="w-2.5 h-2.5 bg-brand-orange rounded-full mr-1 inline-block"></span>
                  Piutang Outstanding
                </span>
              </div>
            </div>

            {/* Custom SVG Bar Chart */}
            <div className="relative w-full h-52 flex items-end justify-between pt-4 px-2">
              {/* Backgrid Lines */}
              <div className="absolute inset-x-0 top-4 bottom-0 flex flex-col justify-between pointer-events-none opacity-35">
                <div className="border-b border-gray-100 w-full h-0"></div>
                <div className="border-b border-gray-100 w-full h-0"></div>
                <div className="border-b border-gray-100 w-full h-0"></div>
                <div className="border-b border-gray-100 w-full h-0"></div>
                <div className="border-b border-gray-100 w-full h-0"></div>
              </div>

              {/* Rep Bars */}
              {salesPerformances.map((rep, idx) => {
                const maxVal = 700000000; // Normalizer
                const realizedHeight = Math.min(100, (rep.realizedCollection / maxVal) * 100);
                const arHeight = Math.min(100, (rep.outstandingAR / maxVal) * 100);

                return (
                  <div key={idx} className="relative flex-1 flex flex-col items-center group z-10 mx-1.5">
                    {/* Tooltip on Hover */}
                    <div className="absolute bottom-full mb-1 bg-brand-charcoal text-white text-[9px] p-2 rounded shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none z-20 min-w-[130px]">
                      <p className="font-bold border-b border-white/20 pb-0.5 mb-1">{rep.salesPersonName}</p>
                      <p>Realisasi: <span className="text-green-400">{formatIDR(rep.realizedCollection)}</span></p>
                      <p>Outstanding: <span className="text-brand-orange">{formatIDR(rep.outstandingAR)}</span></p>
                    </div>

                    {/* Bars Container */}
                    <div className="w-full h-36 flex items-end justify-center space-x-1">
                      {/* Realized Bar */}
                      <div 
                        className="w-3 bg-gradient-to-t from-brand-navy-dark to-brand-navy rounded-t-sm transition-all duration-300 ease-out hover:brightness-110"
                        style={{ height: `${realizedHeight}%` }}
                      ></div>
                      {/* Outstanding Bar */}
                      <div 
                        className="w-3 bg-gradient-to-t from-brand-orange-dark to-brand-orange rounded-t-sm transition-all duration-300 ease-out hover:brightness-110"
                        style={{ height: `${arHeight}%` }}
                      ></div>
                    </div>

                    {/* Label */}
                    <span className="text-[9px] text-gray-400 font-medium mt-1 text-center line-clamp-1">
                      {rep.salesPersonName.split(' ')[0]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-gray-100 flex justify-between items-center text-[11px]">
            <span className="text-gray-400">Rata-rata Realisasi Terbesar: <strong className="text-brand-navy">Budi Santoso</strong></span>
            <button onClick={() => onNavigate('sales')} className="text-brand-navy hover:text-brand-navy-dark font-medium flex items-center hover:underline">
              Detail Performa Sales <ArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
            </button>
          </div>
        </div>

        {/* Chart Column 2: Aging Piutang (Donut Chart representation) */}
        <div className="ikdi-card p-4 bg-white flex flex-col justify-between" id="chart-ar-aging">
          <div>
            <h3 className="text-sm font-display font-semibold text-gray-900 mb-0.5">
              Analisis Usia Piutang (Aging AR)
            </h3>
            <p className="text-[11px] text-gray-400 mb-3">Distribusi outstanding berdasarkan lama waktu invoice terbit</p>

            {/* Custom CSS/SVG Horizontal Segmented Bar Chart */}
            <div className="space-y-3">
              {/* Total Summary */}
              <div className="flex justify-between items-end">
                <span className="text-[11px] text-gray-400">Total Outstanding</span>
                <span className="text-base font-bold text-gray-800 font-mono">{formatIDR(totalAging)}</span>
              </div>

              {/* Progress Bar Stacked */}
              <div className="w-full h-3 rounded bg-gray-100 overflow-hidden flex">
                <div 
                  className="bg-green-500 h-full hover:opacity-90 transition-all duration-300"
                  style={{ width: `${getPercent(aging.current)}%` }}
                  title={`<30 Hari: ${getPercent(aging.current)}%`}
                ></div>
                <div 
                  className="bg-yellow-500 h-full hover:opacity-90 transition-all duration-300"
                  style={{ width: `${getPercent(aging.mid)}%` }}
                  title={`30-60 Hari: ${getPercent(aging.mid)}%`}
                ></div>
                <div 
                  className="bg-orange-500 h-full hover:opacity-90 transition-all duration-300"
                  style={{ width: `${getPercent(aging.long)}%` }}
                  title={`60-90 Hari: ${getPercent(aging.long)}%`}
                ></div>
                <div 
                  className="bg-red-500 h-full hover:opacity-90 transition-all duration-300"
                  style={{ width: `${getPercent(aging.critical)}%` }}
                  title={`>90 Hari: ${getPercent(aging.critical)}%`}
                ></div>
              </div>

              {/* Legend with absolute amounts */}
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between items-center text-[11px]">
                  <div className="flex items-center">
                    <span className="w-2 h-2 rounded-full bg-green-500 mr-1.5"></span>
                    <span className="text-gray-500">&lt; 30 Hari (Lancar)</span>
                  </div>
                  <span className="font-mono font-semibold text-gray-700">{getPercent(aging.current)}% ({formatIDR(aging.current)})</span>
                </div>

                <div className="flex justify-between items-center text-[11px]">
                  <div className="flex items-center">
                    <span className="w-2 h-2 rounded-full bg-yellow-500 mr-1.5"></span>
                    <span className="text-gray-500">30 - 60 Hari (Perhatian)</span>
                  </div>
                  <span className="font-mono font-semibold text-gray-700">{getPercent(aging.mid)}% ({formatIDR(aging.mid)})</span>
                </div>

                <div className="flex justify-between items-center text-[11px]">
                  <div className="flex items-center">
                    <span className="w-2 h-2 rounded-full bg-orange-500 mr-1.5"></span>
                    <span className="text-gray-500">60 - 90 Hari (Macet Ringan)</span>
                  </div>
                  <span className="font-mono font-semibold text-gray-700">{getPercent(aging.long)}% ({formatIDR(aging.long)})</span>
                </div>

                <div className="flex justify-between items-center text-[11px]">
                  <div className="flex items-center">
                    <span className="w-2 h-2 rounded-full bg-red-500 mr-1.5"></span>
                    <span className="text-gray-500">&gt; 90 Hari (Critical)</span>
                  </div>
                  <span className="font-mono font-semibold text-red-600">{getPercent(aging.critical)}% ({formatIDR(aging.critical)})</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-gray-100 flex justify-end">
            <button onClick={() => onNavigate('invoices')} className="text-brand-navy hover:text-brand-navy-dark text-[11px] font-semibold flex items-center hover:underline">
              Analisis Tagihan <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
            </button>
          </div>
        </div>
      </div>

      {/* AI Financial Advisory Copilot & Risk Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        
        {/* Dynamic Risk & Opportunities Feed */}
        <div className="ikdi-card p-4 bg-white dark:bg-slate-900 lg:col-span-2 flex flex-col justify-between" id="ai-strategic-feed">
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <div className="p-1.5 bg-amber-50 dark:bg-slate-800 text-brand-orange rounded">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-display font-semibold text-gray-900 dark:text-white">
                  Rekomendasi Strategis Keuangan
                </h3>
                <p className="text-[11px] text-gray-400">Analisis otomatis terhadap risiko arus kas piutang dagang IKDI</p>
              </div>
            </div>

            <div className="space-y-2.5">
              {dynamicInsights.map((insight, idx) => (
                <div key={idx} className="flex gap-3 p-3 rounded bg-slate-50 border border-slate-100 dark:bg-slate-800/10 dark:border-slate-800/60">
                  <div className="flex-shrink-0 mt-0.5">
                    {insight.type === 'risk' && <ShieldAlert className="w-4.5 h-4.5 text-red-500" />}
                    {insight.type === 'performance' && <AlertTriangle className="w-4.5 h-4.5 text-yellow-500" />}
                    {insight.type === 'success' && <CheckCircle2 className="w-4.5 h-4.5 text-green-500" />}
                    {insight.type === 'opportunity' && <Coins className="w-4.5 h-4.5 text-blue-500" />}
                  </div>
                  <div className="flex-grow">
                    <h4 className="text-xs font-semibold text-gray-950 dark:text-slate-200">{insight.title}</h4>
                    <p className="text-[11px] text-gray-500 dark:text-slate-400 mt-0.5 leading-relaxed">{insight.desc}</p>
                    <div className="mt-2 flex justify-end">
                      <button 
                        onClick={() => {
                          if (insight.type === 'risk' || insight.type === 'performance') {
                            onNavigate('invoices');
                          } else if (insight.type === 'opportunity') {
                            onNavigate('orders');
                          }
                        }}
                        className="text-[10px] bg-brand-navy hover:bg-brand-navy-dark dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-medium px-2.5 py-0.5 rounded transition-colors"
                      >
                        {insight.action}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-850 flex justify-between items-center text-[10px] text-gray-400">
            <span>Rekomendasi diperbarui berdasarkan mutasi ledger terbaru</span>
          </div>
        </div>

        {/* Interactive AI Business Strategy Advisor Terminal */}
        <div className="ikdi-card p-4 bg-white dark:bg-slate-900 flex flex-col justify-between" id="ai-advisor-terminal">
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-brand-orange/10 text-brand-orange rounded">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <div>
                <h3 className="text-xs font-display font-bold text-gray-900 dark:text-white">Asisten Keuangan (Copilot)</h3>
                <p className="text-[10px] text-gray-400">Analisis cepat riwayat & sirkulasi piutang</p>
              </div>
            </div>

            {/* Conversation list */}
            <div className="h-56 overflow-y-auto space-y-2.5 pr-1 text-xs">
              {aiAnswers.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 py-10">
                  <Coins className="w-6 h-6 text-gray-300 mb-2" />
                  <p className="font-medium text-xs text-gray-500 dark:text-slate-400">Tanyakan riwayat mitra usaha</p>
                  <p className="text-[10px] mt-1 max-w-[180px] text-gray-400">Cth: "Bagaimana outstanding Indofood?" atau "Analisis risiko overdue"</p>
                </div>
              ) : (
                aiAnswers.map((ans, idx) => (
                  <div key={idx} className="space-y-1.5 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <p className="font-semibold text-brand-orange flex items-center text-[11px]">
                      <ChevronRight className="w-3 h-3 mr-0.5" /> {ans.q}
                    </p>
                    <p className="text-gray-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/40 p-2 rounded border border-slate-100 dark:border-slate-800 leading-relaxed font-light text-[11px]">
                      {ans.a}
                    </p>
                    <span className="text-[9px] text-gray-450 dark:text-slate-500 font-mono block text-right">{ans.date}</span>
                  </div>
                ))
              )}
              {isGenerating && (
                <div className="flex items-center space-x-1 text-brand-orange text-[11px] animate-pulse py-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-orange animate-bounce"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-orange animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-orange animate-bounce [animation-delay:0.4s]"></div>
                  <span>Menganalisis ledger...</span>
                </div>
              )}
            </div>
          </div>

          <form onSubmit={handleQuerySubmit} className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="relative">
              <input 
                type="text"
                value={insightQuery}
                onChange={(e) => setInsightQuery(e.target.value)}
                placeholder="Tanya asisten (cth: 'overdue')"
                className="w-full bg-slate-50 dark:bg-slate-800 text-gray-900 dark:text-white placeholder-gray-450 dark:placeholder-slate-550 border border-slate-200 dark:border-slate-700 rounded px-3 py-1.5 text-xs focus:outline-none focus:border-brand-orange pr-9"
              />
              <button 
                type="submit"
                className="absolute right-2.5 top-2 text-gray-400 hover:text-brand-orange"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>

      </div>

      {/* Top Ledger Performers Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Top Outstanding Customers */}
        <div className="ikdi-card p-4 bg-white" id="dashboard-top-debtors">
          <div className="flex justify-between items-center mb-3">
            <div>
              <h3 className="text-xs font-display font-semibold text-gray-900">Top Pelanggan Outstanding</h3>
              <p className="text-[11px] text-gray-400">Entitas dengan beban piutang berjalan tertinggi</p>
            </div>
            <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
              Kolektibilitas
            </span>
          </div>

          <div className="space-y-2.5">
            {customers.map((cust, idx) => {
              const custInvoices = invoices.filter(i => i.customerId === cust.id);
              const outstanding = custInvoices.reduce((sum, i) => sum + i.outstandingAmount, 0);
              const totalAmount = custInvoices.reduce((sum, i) => sum + i.totalAmount, 0);
              const usagePercent = totalAmount > 0 ? (outstanding / totalAmount) * 100 : 0;

              return (
                <div key={idx} className="flex items-center justify-between p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <div className="flex-1 min-w-0 pr-4">
                    <p className="text-xs font-semibold text-gray-950 dark:text-slate-200 truncate">{cust.name}</p>
                    <div className="w-full bg-gray-100 dark:bg-slate-800 h-1 rounded-full mt-1.5 overflow-hidden">
                      <div 
                        className={`h-full ${usagePercent > 50 ? 'bg-red-500' : 'bg-brand-navy'}`}
                        style={{ width: `${Math.min(100, usagePercent)}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs font-bold font-mono text-gray-950 dark:text-slate-200">{formatIDR(outstanding)}</p>
                    <p className="text-[9px] text-gray-400 font-mono">Limit: {formatIDR(cust.creditLimit)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Current Unpaid / Overdue High-Risk Invoices */}
        <div className="ikdi-card p-4 bg-white" id="dashboard-high-risk-invoices">
          <div className="flex justify-between items-center mb-3">
            <div>
              <h3 className="text-xs font-display font-semibold text-gray-900">Daftar Tagihan Berisiko</h3>
              <p className="text-[11px] text-gray-400">Invoice berstatus Overdue atau Unpaid nominal besar</p>
            </div>
            <span className="text-[10px] text-red-500 font-bold bg-red-50 dark:bg-red-900/10 px-2 py-0.5 rounded-full flex items-center">
              <ShieldAlert className="w-3 h-3 mr-1" /> Penting
            </span>
          </div>

          <div className="space-y-2.5">
            {invoices
              .filter(i => i.status === 'Overdue' || (i.status === 'Unpaid' && i.outstandingAmount > 100000000))
              .slice(0, 4)
              .map((inv, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 rounded bg-red-50/50 dark:bg-red-950/20 border border-red-100/55 dark:border-red-900/20">
                  <div>
                    <div className="flex items-center space-x-1.5">
                      <span className="text-xs font-bold text-gray-950 dark:text-slate-200">{inv.invoiceNumber}</span>
                      <span className="bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400 text-[8px] font-bold px-1.5 py-0.5 rounded uppercase">
                        {inv.status}
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-0.5 truncate max-w-[180px]">{inv.customerName}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-red-700 dark:text-red-400 font-mono">{formatIDR(inv.outstandingAmount)}</p>
                    <p className="text-[9px] text-gray-400 font-mono">Due: {inv.dueDate}</p>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
