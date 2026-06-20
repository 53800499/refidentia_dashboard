"use client";

import { useMemo, useState, useEffect } from "react";
import { DayPicker } from "react-day-picker";
import {
  LineChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import { format, isSameDay, subDays, eachDayOfInterval } from "date-fns";
import { ChevronDown } from "lucide-react";
import { useWallet } from "@/hooks/useWallet";

// Générer des données horaires pour une journée spécifique
const generateHourlyData = (wallet: any, selectedDate: Date) => {
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const isToday = isSameDay(selectedDate, new Date());

  return hours.map((hour) => {
    // Simuler des données basées sur les stats du wallet
    const baseVolume = wallet?.stats?.today?.volume || 100000;
    const hourlyVolume = Math.floor(baseVolume / 24); // Volume quotidien divisé par 24 heures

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
    const isPastHour = !isToday || hour <= new Date().getHours();
    const volume = isPastHour ? Math.floor(hourlyVolume * (1 + variation)) : 0;

    return {
      hour: hour.toString().padStart(2, '0') + ':00',
      volume: volume,
      transactions: isPastHour ? Math.floor(volume / (Math.random() * 30000 + 5000)) : 0,
      isPast: isPastHour
    };
  });
};

export default function MainChart() {
  const { wallet, loading } = useWallet();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showCalendar, setShowCalendar] = useState(false);
  const [now, setNow] = useState(new Date());

  // Update temps réel
  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  // Générer les données du graphique (horaire pour la journée sélectionnée)
  const chartData = useMemo(() => {
    if (!wallet) return [];

    return generateHourlyData(wallet, selectedDate);
  }, [wallet, selectedDate]);

  const totalVolume = chartData.reduce((acc, item) => acc + item.volume, 0);
  const avgHourlyVolume = totalVolume / chartData.filter(item => item.isPast).length;
  const isToday = isSameDay(selectedDate, now);

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="h-64 bg-gray-200 rounded"></div>
      </div>
    );
  }

  return (
    <div>
      {/* HEADER */}
      <div className="flex justify-between mb-4">
        <div>
          <p className="text-sm text-gray-500">
            Volume horaire - {format(selectedDate, 'dd MMMM yyyy')}
          </p>
          <h2 className="text-2xl font-semibold">
            {totalVolume.toLocaleString()} {wallet?.currency || 'FCFA'}
          </h2>
          <p className="text-xs text-gray-400">
            Moyenne horaire: {avgHourlyVolume.toLocaleString()} {wallet?.currency || 'FCFA'}/h
            {isToday && ` • Mise à jour: ${format(now, 'HH:mm')}`}
          </p>
        </div>

        {/* DATE PICKER */}
        <div className="relative">
          <button
            onClick={() => setShowCalendar(!showCalendar)}
            className="text-gray-500 text-sm flex items-center gap-1"
          >
            {format(selectedDate, "dd MMM yyyy")}
            <ChevronDown className="w-4" />
          </button>

          {showCalendar && (
            <div className="absolute right-0 mt-2 bg-white shadow-lg rounded-xl p-3 z-50">
              <DayPicker
                mode="single"
                selected={selectedDate}
                onSelect={(date) => {
                  if (date) setSelectedDate(date);
                  setShowCalendar(false);
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* GRAPH */}
      <div className="h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>

            <XAxis
              dataKey="hour"
              axisLine={false}
              tickLine={false}
              interval={2}
              tick={{ fontSize: 12 }}
            />

            <Tooltip
              formatter={(value: any, name: string) => {
                if (name === 'volume') {
                  return [`${value?.toLocaleString()} ${wallet?.currency || 'FCFA'}`, 'Volume'];
                }
                return [value, name];
              }}
              labelFormatter={(label) => `Heure: ${label}`}
            />

            {/* LIGNE PRINCIPALE */}
            <Line
              type="monotone"
              dataKey="volume"
              stroke="#635BFF"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: "#635BFF" }}
              connectNulls={false}
            />

            {/* LIGNE POINTILLÉE POUR LES HEURES FUTURES (AUJOURD'HUI UNIQUEMENT) */}
            {isToday && (
              <Line
                type="monotone"
                dataKey={(entry: any) => entry.isPast ? null : entry.volume}
                stroke="#D1D5DB"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={false}
                connectNulls={false}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* LÉGENDE */}
      <div className="flex items-center justify-center gap-6 mt-4 text-xs text-gray-500">
        <div className="flex items-center gap-2">
          <div className="w-3 h-0.5 bg-blue-500"></div>
          <span>Volume réalisé</span>
        </div>
        {isToday && (
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-gray-300 border-t border-dashed"></div>
            <span>Heures à venir</span>
          </div>
        )}
      </div>
    </div>
  );
}