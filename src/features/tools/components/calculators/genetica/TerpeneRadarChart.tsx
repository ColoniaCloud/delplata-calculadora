"use client"

import React from 'react';
import { TerpeneTag } from '@/features/tools/types/genetics';

interface TerpeneRadarChartProps {
  selectedTerpenes?: TerpeneTag[];
  onToggleTerpene?: (terpene: TerpeneTag) => void;
}

interface TerpeneAxis {
  key: TerpeneTag;
  label: string;
  sub: string;
  angle: number;
  defaultWeight: number;
}

export const TerpeneRadarChart: React.FC<TerpeneRadarChartProps> = ({
  selectedTerpenes = ['mirceno', 'limoneno', 'cariofileno'],
  onToggleTerpene,
}) => {
  const axes: TerpeneAxis[] = [
    { key: 'mirceno', label: 'Mirceno', sub: 'Terroso', angle: 270, defaultWeight: 32 },
    { key: 'limoneno', label: 'Limoneno', sub: 'Cítrico', angle: 330, defaultWeight: 24 },
    { key: 'cariofileno', label: 'Cariofileno', sub: 'Pimienta', angle: 30, defaultWeight: 18 },
    { key: 'linalool', label: 'Linalool', sub: 'Lavanda', angle: 90, defaultWeight: 10 },
    { key: 'pineno', label: 'Pineno', sub: 'Pino', angle: 150, defaultWeight: 10 },
    { key: 'terpinoleno', label: 'Terpinoleno', sub: 'Herbal', angle: 210, defaultWeight: 6 },
  ];

  // ViewBox ampliado (380x290) con centro en (190, 145) para que ninguna etiqueta lateral se recorte en mobile
  const viewWidth = 380;
  const viewHeight = 290;
  const centerX = 190;
  const centerY = 145;
  const radius = 84;

  const getCoordinates = (angleInDegrees: number, r: number) => {
    const angleInRadians = (angleInDegrees * Math.PI) / 180;
    return {
      x: centerX + r * Math.cos(angleInRadians),
      y: centerY + r * Math.sin(angleInRadians),
    };
  };

  const gridLevels = [0.2, 0.4, 0.6, 0.8, 1.0];

  const targetPoints = axes
    .map((axis) => {
      const isSelected = selectedTerpenes.includes(axis.key);
      const intensity = isSelected ? 0.9 : 0.25;
      const { x, y } = getCoordinates(axis.angle, radius * intensity);
      return `${x},${y}`;
    })
    .join(' ');

  const tolerancePoints = axes
    .map((axis) => {
      const { x, y } = getCoordinates(axis.angle, radius * 0.55);
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="flex flex-col items-center w-full">
      <div className="relative w-full max-w-[360px]">
        <svg
          viewBox={`0 0 ${viewWidth} ${viewHeight}`}
          className="w-full h-auto"
          role="img"
          aria-label="Gráfico radar del perfil de terpenos"
        >
          {/* Grilla de niveles concéntricos */}
          {gridLevels.map((lvl, idx) => {
            const points = axes
              .map((a) => {
                const { x, y } = getCoordinates(a.angle, radius * lvl);
                return `${x},${y}`;
              })
              .join(' ');
            return (
              <polygon
                key={idx}
                points={points}
                fill="none"
                stroke="#1E293B"
                strokeWidth="1"
                strokeDasharray={idx < 4 ? '3,3' : 'none'}
              />
            );
          })}

          {/* Ejes radiales */}
          {axes.map((a, idx) => {
            const { x, y } = getCoordinates(a.angle, radius);
            return (
              <line
                key={idx}
                x1={centerX}
                y1={centerY}
                x2={x}
                y2={y}
                stroke="#1E293B"
                strokeWidth="1"
              />
            );
          })}

          {/* Polígono de Tolerancia */}
          <polygon
            points={tolerancePoints}
            fill="#D946EF"
            fillOpacity="0.08"
            stroke="#D946EF"
            strokeWidth="1"
            strokeDasharray="2,2"
          />

          {/* Polígono Objetivo Principal */}
          <polygon
            points={targetPoints}
            fill="#8DDC0B"
            fillOpacity="0.25"
            stroke="#8DDC0B"
            strokeWidth="2"
            className="transition-all duration-300"
          />

          {/* Vértices con área táctil cómoda */}
          {axes.map((a, idx) => {
            const isSelected = selectedTerpenes.includes(a.key);
            const intensity = isSelected ? 0.9 : 0.25;
            const { x, y } = getCoordinates(a.angle, radius * intensity);
            return (
              <g
                key={idx}
                className="cursor-pointer"
                onClick={() => onToggleTerpene?.(a.key)}
              >
                <circle cx={x} cy={y} r={14} fill="transparent" />
                <circle
                  cx={x}
                  cy={y}
                  r={isSelected ? 5 : 3.5}
                  fill={isSelected ? '#8DDC0B' : '#94A3B8'}
                  stroke="#0E1522"
                  strokeWidth="1.5"
                />
              </g>
            );
          })}

          {/* Etiquetas de los ejes en 2 líneas para que nunca se corten */}
          {axes.map((a, idx) => {
            const labelRadius = a.angle === 270 || a.angle === 90 ? radius + 24 : radius + 16;
            const labelCoord = getCoordinates(a.angle, labelRadius);
            const isSelected = selectedTerpenes.includes(a.key);

            let textAnchor: 'middle' | 'start' | 'end' = 'middle';
            if (a.angle === 330 || a.angle === 30) textAnchor = 'start';
            if (a.angle === 150 || a.angle === 210) textAnchor = 'end';

            const dyFirst = a.angle === 270 ? -4 : a.angle === 90 ? 6 : -2;

            return (
              <g
                key={idx}
                className="cursor-pointer"
                onClick={() => onToggleTerpene?.(a.key)}
              >
                <text
                  x={labelCoord.x}
                  y={labelCoord.y + dyFirst}
                  textAnchor={textAnchor}
                  fontSize="11"
                  fontWeight="700"
                  className={isSelected ? 'fill-[#8DDC0B]' : 'fill-zinc-200'}
                >
                  {a.label}
                </text>
                <text
                  x={labelCoord.x}
                  y={labelCoord.y + dyFirst + 13}
                  textAnchor={textAnchor}
                  fontSize="10"
                  className="fill-zinc-400"
                >
                  {a.sub} ({a.defaultWeight}%)
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Leyenda */}
      <div className="flex items-center justify-center gap-6 text-xs font-sans text-zinc-300 mt-1">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#8DDC0B]" />
          <span>Perfil buscado</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#D946EF]" />
          <span>Tolerancia</span>
        </div>
      </div>
    </div>
  );
};
