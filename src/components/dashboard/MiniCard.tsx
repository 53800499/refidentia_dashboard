import { ChevronDown, Plus, X } from "lucide-react";
import { useState } from "react";
import {
  LineChart,
  Line,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  addDays,
  startOfMonth,
  endOfMonth,
  format,
  differenceInDays,
  subDays,
  eachDayOfInterval,
  isSameDay,
} from "date-fns";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { useEffect, useRef } from "react";
import { DASHBOARD_COMPONENT } from "@/constants/wording";
import { useWallet } from "@/hooks/useWallet";

/* ---------- Génération des données de graphique cohérentes avec MainChart ---------- */
const generateChartData = (wallet: any, range: { from: Date; to: Date }, granularity: "day" | "hour", metricType: string) => {
  if (!wallet) return [];

  const diffInDays = differenceInDays(range.to, range.from) + 1;

  if (granularity === "hour" || diffInDays === 1) {
    // Données horaires pour une journée (comme MainChart)
    const hours = Array.from({ length: 24 }, (_, i) => i);
    const isToday = isSameDay(range.to, new Date());
    const isFutureDay = range.to > new Date() && !isToday;

    return hours.map((hour) => {
      let baseValue = 0;

      // Adapter la valeur de base selon le type de métrique
      switch (metricType) {
        case "Volume brut":
        case "Volume aujourd'hui":
          baseValue = wallet.stats?.today?.volume || 100000;
          break;
        case "Solde disponible":
          baseValue = wallet.availableBalance || 1000000;
          break;
        case "Transactions":
          baseValue = wallet.stats?.today?.transactions || 50;
          break;
        case "En attente":
          baseValue = wallet.pendingBalance || 100000;
          break;
        default:
          baseValue = wallet.stats?.today?.volume || 100000;
      }

      const hourlyValue = Math.floor(baseValue / 24);

      // Variation horaire réaliste (pics aux heures de bureau)
      let variation = 0;
      if (hour >= 9 && hour <= 17) { // Heures de bureau
        variation = (Math.random() - 0.3) * 0.8; // +20% à -50%
      } else if (hour >= 18 && hour <= 22) { // Soirée
        variation = (Math.random() - 0.5) * 0.6; // -30% à +0%
      } else { // Nuit
        variation = (Math.random() - 0.7) * 0.4; // -50% à -30%
      }

      // Pour les jours passés, toutes les données sont disponibles
      // Pour aujourd'hui, seules les heures passées sont remplies
      // Pour les jours futurs, aucune donnée
      const isPastHour = !isToday || hour <= new Date().getHours();
      const hasData = !isFutureDay && isPastHour;

      const value = hasData ? Math.floor(hourlyValue * (1 + variation)) : 0;

      return {
        time: hour.toString().padStart(2, '0') + ':00',
        v: value,
        isPast: isPastHour
      };
    });
  } else {
    // Données journalières pour plusieurs jours
    const dateRange = eachDayOfInterval({
      start: range.from,
      end: range.to
    });

    return dateRange.map((date, index) => {
      let baseValue = 0;
      const isFutureDate = date > new Date();
      const isToday = isSameDay(date, new Date());

      // Adapter la valeur de base selon le type de métrique
      switch (metricType) {
        case "Volume brut":
          baseValue = wallet.stats?.month?.volume || 1000000;
          break;
        case "Solde disponible":
          baseValue = wallet.availableBalance || 1000000;
          break;
        case "Transactions":
          baseValue = wallet.stats?.month?.transactions || 500;
          break;
        case "En attente":
          baseValue = wallet.pendingBalance || 100000;
          break;
        default:
          baseValue = wallet.stats?.month?.volume || 1000000;
      }

      const dailyValue = Math.floor(baseValue / diffInDays);

      // Pas de variation pour les jours futurs - seules les données passées ont des variations
      const variation = isFutureDate ? 0 : (Math.random() - 0.5) * 0.3; // ±15% variation seulement pour les données passées

      return {
        time: format(date, 'dd/MM'),
        v: isFutureDate ? 0 : Math.floor(dailyValue * (1 + variation)),
        isFuture: isFutureDate,
        isToday: isToday
      };
    });
  }
};

/* ---------- Mini Card ---------- */
function MiniCard({
  title,
  value,
  change,
  range,
  granularity,
  selectable = false,
  selected = false,
  onClick,
}: any) {
  const { wallet } = useWallet();
  const data = generateChartData(wallet, range, granularity, title);
  const isPositive = change?.startsWith("+");

  return (
<div
  onClick={onClick}
  className={`
    relative rounded-2xl border p-5 bg-white transition
    ${selectable ? "cursor-pointer hover:border-blue-400" : ""}
    ${selected ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-200"}
  `}
>      {selected && (
        <div className="absolute top-2 right-2 text-xs bg-blue-500 text-white px-2 py-0.5 rounded-full">
          ✓
        </div>
      )}
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <span className="text-xs text-gray-400">
          {differenceInDays(range.to, range.from) || 1}{" "}
          {granularity === "hour" ? "h" : "j"}
        </span>
      </div>

      <h3 className="text-2xl font-semibold text-gray-900">{value}</h3>
      <p className="text-xs text-gray-400 mb-2">
        {change} {DASHBOARD_COMPONENT.MINI_CARD.ITEM.PERIODE}
      </p>

      {/* Graph */}
      <div className="h-[70px] mt-3">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <Tooltip
              cursor={false}
              contentStyle={{
                background: "#111",
                border: "none",
                borderRadius: "6px",
                fontSize: "12px",
                padding: "6px 8px",
                color: "#fff",
              }}
              labelStyle={{ display: "none" }}
              formatter={(value: any, name: any, props: any) => {
                const formattedValue = value.toLocaleString();
                const currency = wallet?.currency || 'FCFA';
                const timeLabel = props.payload.time;

                // Adapter le format selon le type de métrique
                if (title === "Transactions") {
                  return [`${formattedValue}`, `${timeLabel}`];
                } else {
                  return [`${formattedValue} ${currency}`, `${timeLabel}`];
                }
              }}
            />
            <Line
              type="monotone"
              dataKey="v"
              stroke={data.some(d => d.isFuture && d.v === 0) ? "#E5E7EB" : "#635BFF"}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 3 }}
              isAnimationActive
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Dates */}
      <div className="flex justify-between text-xs text-gray-400 mt-2">
        <span>{format(range.from, "d MMM")}</span>
        <span>{format(range.to, "d MMM")}</span>
      </div>

      <div className="border-t border-gray-100 mt-2"></div>

      <p className={`text-xs mt-2 font-medium ${isPositive ? "text-green-600" : "text-red-500"}`}>
        {change} {DASHBOARD_COMPONENT.MINI_CARD.ITEM.PERIODE_}
      </p>
    </div>
  );
}

/* ---------- MAIN ---------- */
export default function ReportsOverview() {
  const { wallet, loading } = useWallet();
  const today = new Date();

  const [range, setRange] = useState({
    from: addDays(today, -7),
    to: today,
  });

  const [granularity, setGranularity] = useState<"day" | "hour">("day");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showGranularity, setShowGranularity] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [activeGraphs, setActiveGraphs] = useState([
    "Volume brut",
    "Solde disponible",
    "Transactions",
  ]);
  const [tempSelectedGraphs, setTempSelectedGraphs] = useState([...activeGraphs]);
const wrapperRef = useRef<HTMLDivElement>(null);

useEffect(() => {
  const handleClickOutside = (event: any) => {
    if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
      setShowDatePicker(false);
      setShowGranularity(false);
    }
  };

  document.addEventListener("mousedown", handleClickOutside);
  return () => document.removeEventListener("mousedown", handleClickOutside);
}, []);

  // Générer les données dynamiques basées sur le wallet
  const allGraph = wallet ? [
    {
      title: "Volume brut",
      value: `${wallet.stats.month.volume.toLocaleString()} ${wallet.currency}`,
      change: "+12.5%"
    },
    {
      title: "Solde disponible",
      value: `${wallet.availableBalance.toLocaleString()} ${wallet.currency}`,
      change: "+5.2%"
    },
    {
      title: "Transactions",
      value: wallet.stats.today.transactions.toString(),
      change: "+8.1%"
    },
    {
      title: "Volume aujourd'hui",
      value: `${wallet.stats.today.volume.toLocaleString()} ${wallet.currency}`,
      change: "+15.3%"
    },
    {
      title: "En attente",
      value: `${wallet.pendingBalance.toLocaleString()} ${wallet.currency}`,
      change: "-2.1%"
    },
  ] : [
    { title: "Volume brut", value: "0 FCFA", change: "0%" },
    { title: "Solde disponible", value: "0 FCFA", change: "0%" },
    { title: "Transactions", value: "0", change: "0%" },
    { title: "Volume aujourd'hui", value: "0 FCFA", change: "0%" },
    { title: "En attente", value: "0 FCFA", change: "0%" },
  ];

  const presets = [
    { label: "Aujourd'hui", getRange: () => ({ from: today, to: today }) },
    { label: "7 derniers jours", getRange: () => ({ from: addDays(today, -7), to: today }) },
    { label: "30 derniers jours", getRange: () => ({ from: addDays(today, -30), to: today }) },
    { label: "Ce mois", getRange: () => ({ from: startOfMonth(today), to: endOfMonth(today) }) },
  ];

  if (loading) {
    return (
      <div className="space-y-6 mb-20">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 mb-20">
      {/* HEADER */}
      <div>
        <h2 className="text-3xl mb-6 font-semibold text-gray-900">{DASHBOARD_COMPONENT.MINI_CARD.REPORTSOVERVIEW.TITLE}</h2>

        <div className="flex justify-between gap-2 border-b pb-4 flex-wrap">
          <div ref={wrapperRef} className="flex gap-2 flex-wrap">
            {/* DATE */}
            <div className="relative">
              <button onClick={() => {
                  setShowDatePicker((prev) => !prev);
                  setShowGranularity(false);
                }} className="px-3 py-1.5 rounded-full border text-sm flex items-center gap-1">
                <div className="border-r-2 border-gray-300 px-2">{DASHBOARD_COMPONENT.MINI_CARD.REPORTSOVERVIEW.DATE}</div>
                <div className="px-2 text-blue-500 flex items-center gap-1">
                  {range.from.toLocaleDateString()} - {range.to.toLocaleDateString()}
                  <ChevronDown className="w-4" />
                </div>
              </button>


                {showDatePicker && (
    <div className="absolute mt-2 bg-white border rounded-xl shadow-lg p-4 gap-4 z-50 flex">
                <div className="space-y-2 text-sm border-r pr-3">
                  {presets.map((p) => (
                    <div
                      key={p.label}
                      className="cursor-pointer hover:bg-gray-100 px-2 py-1 rounded w-30"
                      onClick={() => setRange(p.getRange())}
                    >
                      {p.label}
                    </div>
                  ))}
                </div>

                <DayPicker
                  mode="range"
                  selected={range}
                  onSelect={(r: any) => r && setRange(r)}
                />
              </div>)}
            </div>

            {/* GRANULARITE */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowGranularity((prev) => !prev);
                  setShowDatePicker(false);
                }}
                className="px-3 py-1.5 rounded-full border text-sm text-blue-500 flex items-center gap-1"
              >
                Par {granularity === "day" ? "jour" : "heure"} <ChevronDown className="w-4" />
              </button>

              {showGranularity && (
                <div className="absolute bg-white border rounded-xl shadow-lg p-4 z-50 w-30">
                <div className="flex flex-col gap-2 text-sm">
                  <label className="flex gap-2">
                    <input
                      type="radio"
                      checked={granularity === "hour"}
                      onChange={() => setGranularity("hour")}
                    />
                    Par heure
                  </label>
                  <label className="flex gap-2">
                    <input
                      type="radio"
                      checked={granularity === "day"}
                      onChange={() => setGranularity("day")}
                    />
                    Par jour
                  </label>
                </div>
              </div>)}
            </div>
          </div>

          {/* ACTION */}
          <button
            onClick={() => {
              setTempSelectedGraphs([...activeGraphs]);
              setShowModal(true);
            }}
            className="flex items-center text-sm px-3 py-1.5 rounded-lg border"
          >
            {DASHBOARD_COMPONENT.MINI_CARD.REPORTSOVERVIEW.ACTION}
          </button>
        </div>
      </div>

      {/* CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {allGraph
          .filter((g) => activeGraphs.includes(g.title))
          .map((g) => (
            <MiniCard
              key={g.title}
              {...g}
              range={range}
              granularity={granularity}
            />
          ))}
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-99 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-5xl">
            <div className="flex justify-between mb-4">
              <h2 className="text-lg font-semibold">{DASHBOARD_COMPONENT.MINI_CARD.REPORTSOVERVIEW.MODAL.TITLE}</h2>
              <button onClick={() => setShowModal(false)}>
                <X />
              </button>
            </div>

            <div className="flex flex-wrap gap-4 py-2 max-h-[600px] overflow-y-auto">
              {allGraph.map((g) => {
                const isSelected = tempSelectedGraphs.includes(g.title);

                return (
                  <div key={g.title} className="w-[300px]">
                    <MiniCard
                      {...g}
                      range={range}
                      granularity={granularity}
                      selectable
                      selected={isSelected}
                      onClick={() => {
                        setTempSelectedGraphs((prev) =>
                          prev.includes(g.title)
                            ? prev.filter((t) => t !== g.title)
                            : [...prev, g.title]
                        );
                      }}
                    />
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end mt-4 gap-2">
              <button onClick={() => setShowModal(false)}>{DASHBOARD_COMPONENT.MINI_CARD.REPORTSOVERVIEW.MODAL.BUTTON_CANCEL}</button>
              <button
                onClick={() => {
                  setActiveGraphs(tempSelectedGraphs);
                  setShowModal(false);
                }}
                className="bg-blue-500 text-white px-3 py-1 rounded"
              >
                {DASHBOARD_COMPONENT.MINI_CARD.REPORTSOVERVIEW.MODAL.BUTTON_APPLY}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Bottom section (like Stripe empty states) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-50">
        <div className="rounded-2xl border border-gray-200 p-6 h-74">
            <h1 className="text-sm text-gray-500 font-medium mb-4">{DASHBOARD_COMPONENT.MINI_CARD.REPORTSOVERVIEW.BOTTOM_SECTION.CARD.TITLE}</h1>
            <div className="rounded-2xl border-2 h-55 flex justify-center items-center border-dashed border-gray-200 p-6 text-center text-sm text-gray-400">
                <span className="bg-gray-200 p-4 rounded-xl">{DASHBOARD_COMPONENT.MINI_CARD.REPORTSOVERVIEW.BOTTOM_SECTION.CARD.EMPTY}</span> 
            </div>
        </div>
        

        <div className="rounded-2xl border border-gray-200 p-6">
          <div className="flex justify-between mb-6">
            <h1 className="text-sm text-gray-500 mb-3">
                {DASHBOARD_COMPONENT.MINI_CARD.REPORTSOVERVIEW.BOTTOM_SECTION.CARD_.TITLE}
            </h1>
            <div className="text-sm text-gray-900 mb-3">{DASHBOARD_COMPONENT.MINI_CARD.REPORTSOVERVIEW.BOTTOM_SECTION.CARD_.INFO}</div>
          </div>
          

          <div className="space-y-2 text-sm text-gray-700">
            <div className="flex justify-between">
              <span>Client A</span>
              <span className="font-medium">120 000 FCFA</span>
            </div>
            <div className="flex justify-between">
              <span>Client B</span>
              <span className="font-medium">98 000 FCFA</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}