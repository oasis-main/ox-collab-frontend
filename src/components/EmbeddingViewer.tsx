import { Group, SegmentedControl, Stack, Switch, Text } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import Plot from "react-plotly.js";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import type { EmbeddingPoint } from "../types/api";

type Dim = 1 | 2 | 3;

interface Props {
  source?: string;
  height?: number;
}

export function EmbeddingViewer({ source, height = 600 }: Props) {
  const [dim, setDim] = useState<Dim>(2);
  const [time, setTime] = useState(false);
  const navigate = useNavigate();

  const { data: points = [], isLoading } = useQuery<EmbeddingPoint[]>({
    queryKey: ["projection", dim, source, time],
    queryFn: () => api.projection(dim, source, time),
  });

  const trace = useMemo(() => {
    return buildTrace(points, dim, time);
  }, [points, dim, time]);

  const handleClick = (event: Plotly.PlotMouseEvent) => {
    const pt = event.points?.[0];
    if (!pt) return;
    const customData = pt.customdata as unknown as { record_id: number };
    if (customData?.record_id) {
      navigate(`/records/${customData.record_id}`);
    }
  };

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <Group gap="md">
          <SegmentedControl
            value={String(dim)}
            onChange={(v) => setDim(Number(v) as Dim)}
            data={[
              { label: "1D", value: "1" },
              { label: "2D", value: "2" },
              { label: "3D", value: "3" },
            ]}
          />
          <Switch
            label="Time axis (4D)"
            checked={time}
            onChange={(e) => setTime(e.currentTarget.checked)}
            disabled={dim !== 3}
          />
        </Group>
        <Text size="sm" c="dimmed">
          {points.length} points{isLoading ? " (loading…)" : ""}
        </Text>
      </Group>

      <Plot
        data={trace.data}
        layout={{
          ...trace.layout,
          autosize: true,
          height,
          margin: { l: 40, r: 40, t: 40, b: 40 },
          hovermode: "closest",
          paper_bgcolor: "transparent",
          plot_bgcolor: "transparent",
        }}
        config={{
          displaylogo: false,
          modeBarButtonsToRemove: ["sendDataToCloud", "lasso2d", "select2d"],
          responsive: true,
        }}
        onClick={handleClick}
        style={{ width: "100%" }}
      />

      <Text size="xs" c="dimmed" ta="center">
        Click any point to open the record. Hover for a preview.
      </Text>
    </Stack>
  );
}

// ────────────────────────────────────────────────────────────────────

function buildTrace(points: EmbeddingPoint[], dim: Dim, time: boolean) {
  if (!points.length) return { data: [], layout: {} } as { data: any[]; layout: any };

  const customdata = points.map((p) => ({ record_id: p.record_id }));
  const hovertext = points.map(
    (p) =>
      `<b>${escapeHtml(p.title.slice(0, 80))}</b><br>` +
      `source: ${p.color_label || "?"}<br>` +
      `record_id: ${p.record_id}<br>` +
      `<i>${new Date(p.snapshot_ts).toLocaleString()}</i>`,
  );
  const colors = colorsFromLabels(points.map((p) => p.color_label || "default"));

  if (dim === 1) {
    return {
      data: [
        {
          type: "scatter",
          mode: "markers",
          x: points.map((p) => p.coords[0] ?? 0),
          y: points.map(() => Math.random() * 0.1),
          customdata,
          hovertext,
          hovertemplate: "%{hovertext}<extra></extra>",
          marker: { color: colors, size: 8, opacity: 0.7 },
        },
      ],
      layout: {
        xaxis: { title: "PC1" },
        yaxis: { showticklabels: false, title: "" },
      },
    };
  }

  if (dim === 2) {
    return {
      data: [
        {
          type: "scatter",
          mode: "markers",
          x: points.map((p) => p.coords[0] ?? 0),
          y: points.map((p) => p.coords[1] ?? 0),
          customdata,
          hovertext,
          hovertemplate: "%{hovertext}<extra></extra>",
          marker: { color: colors, size: 8, opacity: 0.75 },
        },
      ],
      layout: {
        xaxis: { title: "PC1", zeroline: false },
        yaxis: { title: "PC2", zeroline: false },
      },
    };
  }

  // dim === 3
  if (!time) {
    return {
      data: [
        {
          type: "scatter3d",
          mode: "markers",
          x: points.map((p) => p.coords[0] ?? 0),
          y: points.map((p) => p.coords[1] ?? 0),
          z: points.map((p) => p.coords[2] ?? 0),
          customdata,
          hovertext,
          hovertemplate: "%{hovertext}<extra></extra>",
          marker: { color: colors, size: 4, opacity: 0.85 },
        },
      ],
      layout: {
        scene: {
          xaxis: { title: "PC1" },
          yaxis: { title: "PC2" },
          zaxis: { title: "PC3" },
        },
      },
    };
  }

  // 4D = 3D + time-bucketed animation frames + scrubber slider
  const buckets = new Map<string, EmbeddingPoint[]>();
  for (const p of points) {
    const day = new Date(p.snapshot_ts).toISOString().slice(0, 10);
    if (!buckets.has(day)) buckets.set(day, []);
    buckets.get(day)!.push(p);
  }
  const days = Array.from(buckets.keys()).sort();

  const frames = days.map((day) => {
    const subset = buckets.get(day)!;
    return {
      name: day,
      data: [
        {
          x: subset.map((p) => p.coords[0] ?? 0),
          y: subset.map((p) => p.coords[1] ?? 0),
          z: subset.map((p) => p.coords[2] ?? 0),
          customdata: subset.map((p) => ({ record_id: p.record_id })),
          hovertext: subset.map(
            (p) =>
              `<b>${escapeHtml(p.title.slice(0, 80))}</b><br>` +
              `${day}<br>id: ${p.record_id}`,
          ),
        },
      ],
    };
  });

  const initial = buckets.get(days[0])!;

  return {
    data: [
      {
        type: "scatter3d",
        mode: "markers",
        x: initial.map((p) => p.coords[0] ?? 0),
        y: initial.map((p) => p.coords[1] ?? 0),
        z: initial.map((p) => p.coords[2] ?? 0),
        customdata: initial.map((p) => ({ record_id: p.record_id })),
        hovertext: initial.map(
          (p) => `<b>${escapeHtml(p.title.slice(0, 80))}</b><br>${days[0]}<br>id: ${p.record_id}`,
        ),
        hovertemplate: "%{hovertext}<extra></extra>",
        marker: { color: colorsFromLabels(initial.map((p) => p.color_label || "default")), size: 4, opacity: 0.85 },
      },
    ],
    layout: {
      scene: { xaxis: { title: "PC1" }, yaxis: { title: "PC2" }, zaxis: { title: "PC3" } },
      sliders: [
        {
          steps: days.map((d) => ({
            label: d,
            method: "animate",
            args: [[d], { mode: "immediate", frame: { duration: 300, redraw: true } }],
          })),
          x: 0.1,
          len: 0.9,
          currentvalue: { prefix: "Snapshot: " },
        },
      ],
      updatemenus: [
        {
          type: "buttons",
          showactive: false,
          y: 0,
          x: 0,
          buttons: [
            {
              label: "▶ Play",
              method: "animate",
              args: [null, { fromcurrent: true, frame: { duration: 600, redraw: true } }],
            },
            {
              label: "⏸ Pause",
              method: "animate",
              args: [[null], { mode: "immediate" }],
            },
          ],
        },
      ],
    },
    frames,
  };
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function colorsFromLabels(labels: string[]): string[] {
  const palette = ["#2E86AB", "#E63946", "#F4A261", "#2A9D8F", "#9B5DE5", "#F15BB5"];
  const map = new Map<string, string>();
  let next = 0;
  return labels.map((l) => {
    if (!map.has(l)) {
      map.set(l, palette[next % palette.length]);
      next++;
    }
    return map.get(l)!;
  });
}
