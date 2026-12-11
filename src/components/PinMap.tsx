import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch'
import type { Pin } from '../db'
import { VIETNAM_RINGS } from '../data/vietnamOutline'
import { PIN_TYPES } from '../data/pinTypes'

// A simple, zoomable picture of Vietnam with our pins on it. No streets: it just shows where things are.
// Projection: longitude/latitude scaled into an SVG box ("equirectangular"), squeezed horizontally by
// cos(latitude) so the country isn't stretched.

const LNG_MIN = 102.0
const LNG_MAX = 110.0
const LAT_MIN = 8.3
const LAT_MAX = 23.6
const K = Math.cos((16 * Math.PI) / 180) // squeeze factor at Vietnam's middle latitude
const H = 1000
const W = ((LNG_MAX - LNG_MIN) * K * H) / (LAT_MAX - LAT_MIN)

const x = (lng: number) => ((lng - LNG_MIN) / (LNG_MAX - LNG_MIN)) * W
const y = (lat: number) => ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * H

const OUTLINE = VIETNAM_RINGS.map((ring) => 'M' + ring.map(([lng, lat]) => `${x(lng).toFixed(1)},${y(lat).toFixed(1)}`).join('L') + 'Z').join(' ')

const CITIES: [string, number, number][] = [
  ['Hà Nội', 21.03, 105.85],
  ['Hà Giang', 22.82, 104.98],
  ['Huế', 16.46, 107.59],
  ['Đà Nẵng', 16.05, 108.2],
  ['Đà Lạt', 11.94, 108.44],
  ['TP HCM', 10.78, 106.7],
]

export default function PinMap({ pins, onSelect }: { pins: Pin[]; onSelect: (p: Pin) => void }) {
  return (
    <div className="pinmap">
      <TransformWrapper minScale={1} maxScale={40} initialScale={1} doubleClick={{ step: 1.5 }} centerOnInit>
        <TransformComponent wrapperStyle={{ width: '100%', height: '100%' }} contentStyle={{ width: '100%', height: '100%' }}>
          <svg viewBox={`-20 -20 ${(W + 40).toFixed(0)} ${H + 40}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
            <path d={OUTLINE} fill="#fbf1dc" stroke="#d4aa3a" strokeWidth={2} />
            {CITIES.map(([name, lat, lng]) => (
              <g key={name}>
                <circle cx={x(lng)} cy={y(lat)} r={3} fill="#01615f" />
                <text x={x(lng) + 6} y={y(lat) + 4} fontSize={14} fill="#01615f" fontWeight={600}>
                  {name}
                </text>
              </g>
            ))}
            {pins.map((p) => (
              <g key={p.id} onClick={() => onSelect(p)} style={{ cursor: 'pointer' }}>
                <circle cx={x(p.lng)} cy={y(p.lat)} r={9} fill="#d4aa3a" stroke="#004443" strokeWidth={2} />
                <text x={x(p.lng)} y={y(p.lat) - 10} fontSize={18} textAnchor="middle">
                  {PIN_TYPES[p.type].icon}
                </text>
              </g>
            ))}
          </svg>
        </TransformComponent>
      </TransformWrapper>
      <p className="pinmap-hint">Pinch to zoom · tap a pin</p>
    </div>
  )
}
