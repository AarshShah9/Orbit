"use client";

import dynamic from "next/dynamic";
import type { ApexOptions } from "apexcharts";

const ApexChart = dynamic(
  () => import("react-apexcharts").then((mod) => mod.default),
  { ssr: false },
);

type FriendDatum = {
  name: string;
  compatibility: number;
};

type Props = {
  friends: FriendDatum[];
  height?: number;
};

/**
 * Radial bar chart for compatibility scores
 */
export function RadialChart({ friends, height = 340 }: Props) {
  if (!friends.length) return null;

  const series = friends.map((f) =>
    Math.max(0, Math.min(100, f.compatibility ?? 0)),
  );
  const labels = friends.map((f) => f.name || "Friend");

  // this is the palette used to color every bar in the chart
  const palette = [
    "#FBBF24", // warm yellow
    "#F43F5E", // coral/rose
    "#EC4899", // pink
    "#C084FC", // violet
    "#4ADE80", // mint green
    "#F97316", // orange
  ];

  const options: ApexOptions = {
    chart: {
      type: "radialBar",
      sparkline: { enabled: true },
      toolbar: { show: false },
      animations: { enabled: true },
    },
    plotOptions: {
      radialBar: {
        hollow: {
          size: "40%",
          background: "#0b1220",
        },
        track: {
          background: "#111827",
          strokeWidth: "100%",
          margin: 6,
        },
        dataLabels: {
          show: true,
          name: { fontSize: "13px" },
          value: {
            fontSize: "16px",
            fontWeight: 600,
            offsetY: 0,
            formatter: (val) => `${Math.round(Number(val))}%`,
          },
          total: { show: false },
        },
      },
    },
    labels,
    legend: {
      show: labels.length > 4,
      position: "bottom",
      fontSize: "12px",
      labels: { colors: "#e5e7eb" },
      markers: { size: 10, strokeWidth: 0 },
    },
    colors: palette,
    fill: {
      type: "gradient",
      gradient: {
        shade: "dark",
        shadeIntensity: 0.2,
        type: "diagonal1",
        inverseColors: false,
        opacityFrom: 0.95,
        opacityTo: 1,
        stops: [0, 45, 100],
      },
    },
    tooltip: {
      theme: "dark",
      y: {
        formatter: (val: number) => `${Math.round(val)}%`,
      },
    },
  };

  return (
    <div className="relative flex items-center justify-center">
      <ApexChart
        type="radialBar"
        height={height}
        series={series}
        options={options}
      />
    </div>
  );
}
