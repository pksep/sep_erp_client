<template>
  <g
    aria-hidden="true"
    class="machine"
    :data-equipment-kind="kind"
    :style="materialPaint"
  >
    <defs>
      <linearGradient :id="materialId + '-body'" x2="0.3" y2="1">
        <stop class="light-stop" />
        <stop class="body-stop" offset="0.55" />
        <stop class="shade-stop" offset="1" />
      </linearGradient>
      <linearGradient :id="materialId + '-side'" x2="0.85" y2="1">
        <stop class="body-stop" />
        <stop class="side-stop" offset="1" />
      </linearGradient>
      <linearGradient :id="materialId + '-metal'" x2="0.25" y2="1">
        <stop class="metal-shade-stop" />
        <stop class="light-stop" offset="0.3" />
        <stop class="metal-stop" offset="0.55" />
        <stop class="metal-shade-stop" offset="1" />
      </linearGradient>
      <linearGradient :id="materialId + '-glass'" x2="0.8" y2="1">
        <stop class="glass-stop" />
        <stop class="dark-stop" offset="1" />
      </linearGradient>
      <linearGradient :id="materialId + '-blue'" x2="0.6" y2="1">
        <stop class="blue-light-stop" />
        <stop class="blue-stop" offset="0.45" />
        <stop class="blue-shade-stop" offset="1" />
      </linearGradient>
    </defs>

    <g class="machine-geometry" transform="translate(0 -7) scale(0.9)">
      <!-- Закрытый токарный центр: остекление, рабочая камера и пульт. -->
      <g v-if="kind === 'cnc'">
        <path
          class="dark"
          d="M-45,-8 -37,-4 -37,2 -45,-2Z M4,18 13,23 13,29 4,24Z M39,3 46,-1 46,5 39,9Z"
        />
        <path class="top" d="M-49,-46 -16,-65 47,-31 14,-12Z" />
        <path class="body" d="M-49,-46 14,-12 14,24 -49,-10Z" />
        <path class="side" d="M14,-12 47,-31 47,5 14,24Z" />
        <path class="blue" d="M-49,-15 14,19 14,24 -49,-10Z" />
        <path class="blue-dark" d="M14,19 47,0 47,5 14,24Z" />
        <path class="top bevel" d="M-49,-46 14,-12 14,-9 -49,-43Z" />
        <path class="dark" d="M-43,-38 -7,-18 -7,6 -43,-14Z" />
        <path class="glass" d="M-41,-35 -9,-17 -9,3 -41,-15Z" />
        <path class="metal" d="M-38,-19 -32,-22 -13,-12 -19,-8Z" />
        <path class="metal-line" d="M-33,-27 -15,-17 M-33,-24 -15,-14" />
        <ellipse
          class="metal"
          cx="-33"
          cy="-25"
          rx="3.4"
          ry="5"
          transform="rotate(-28 -33 -25)"
        />
        <path class="dark" d="M-18,-21 -14,-19 -14,-12 -18,-14Z" />
        <path class="glass-reflection" d="M-39,-33 -30,-28 -15,2 -24,-3Z" />
        <path class="seam" d="M-24,-36 -24,-4 M-4,-20 -4,10 M-43,-8 8,19" />
        <path class="handle" d="M-5,-12 -5,-4" />
        <path class="side" d="M0,-24 12,-17 12,5 0,-2Z" />
        <path class="dark" d="M2,-21 10,-16 10,-8 2,-13Z" />
        <path class="screen" d="M3,-19 9,-16 9,-10 3,-13Z" />
        <path class="screen-line" d="M4,-16 8,-14 M4,-14 6,-13" />
        <path
          class="button-detail"
          d="M3,-9 4,-8 M6,-7 7,-6 M9,-5 10,-4 M3,-6 4,-5 M6,-4 7,-3"
        />
        <ellipse class="blue" cx="8" cy="0" rx="1.6" ry="2" />
        <path class="seam" d="M21,-13 40,-24 40,-1 21,10Z" />
        <path
          class="vent"
          d="M25,-10 36,-16 M25,-7 36,-13 M25,-4 36,-10 M25,-1 36,-7 M25,2 36,-4"
        />
        <path class="metal-line" d="M28,-47 28,-59" />
        <ellipse class="metal" cx="28" cy="-47" rx="3" ry="1.5" />
        <path class="blue" d="M26,-64 Q28,-66 30,-64 L30,-59 Q28,-57 26,-59Z" />
        <ellipse class="top" cx="28" cy="-64" rx="2" ry="1" />
      </g>

      <!-- Открытый токарный станок: станина, патрон, суппорт и задняя бабка. -->
      <g v-else-if="kind === 'lathe'">
        <path
          class="body"
          d="M-44,-8 -26,2 -26,24 -44,14Z M13,23 28,31 28,43 13,35Z"
        />
        <path
          class="side"
          d="M-26,2 -14,-5 -14,17 -26,24Z M28,31 42,23 42,35 28,43Z"
        />
        <path
          class="dark"
          d="M-46,13 -25,24 -25,27 -46,16Z M11,34 29,44 29,47 11,37Z"
        />
        <path class="top" d="M-49,-15 -16,-34 49,2 16,21Z" />
        <path class="body" d="M-49,-15 16,21 16,27 -49,-9Z" />
        <path class="side" d="M16,21 49,2 49,8 16,27Z" />
        <path class="blue" d="M-49,-11 16,25 16,28 -49,-8Z" />
        <path class="dark" d="M-29,-19 -15,-27 42,4 28,12Z" />
        <path class="rail" d="M-28,-20 31,12 M-20,-25 40,7" />
        <path class="top" d="M-45,-45 -25,-57 -6,-46 -26,-34Z" />
        <path class="blue" d="M-45,-45 -26,-34 -26,-8 -45,-19Z" />
        <path class="side" d="M-26,-34 -6,-46 -6,-20 -26,-8Z" />
        <path class="seam" d="M-40,-40 -31,-35 -31,-17 -40,-22Z" />
        <path
          class="vent"
          d="M-38,-35 -34,-33 M-38,-32 -34,-30 M-38,-29 -34,-27"
        />
        <path class="shaft" d="M-10,-30 27,-10" />
        <path class="shaft-highlight" d="M-9,-32 26,-13" />
        <ellipse
          class="dark"
          cx="-9"
          cy="-31"
          rx="5"
          ry="9"
          transform="rotate(-28 -9 -31)"
        />
        <ellipse
          class="metal"
          cx="-6"
          cy="-30"
          rx="5"
          ry="8"
          transform="rotate(-28 -6 -30)"
        />
        <ellipse
          class="dark"
          cx="-6"
          cy="-30"
          rx="1.6"
          ry="3"
          transform="rotate(-28 -6 -30)"
        />
        <path class="jaw" d="M-8,-36 -5,-34 M-2,-29 -4,-28 M-7,-24 -8,-27" />
        <path class="top" d="M-7,-10 5,-17 23,-7 11,0Z" />
        <path class="blue" d="M-7,-10 11,0 11,9 -7,-1Z" />
        <path class="side" d="M11,0 23,-7 23,2 11,9Z" />
        <path class="metal" d="M1,-17 6,-20 15,-15 10,-12 10,-6 1,-11Z" />
        <path class="tool" d="M5,-22 11,-19" />
        <ellipse
          class="wheel"
          cx="3"
          cy="3"
          rx="3.6"
          ry="4.8"
          transform="rotate(-28 3 3)"
        />
        <path class="metal-line" d="M1,2 6,5 M3,0 3,6 M6,5 8,6" />
        <path class="top" d="M24,-23 36,-30 46,-24 34,-17Z" />
        <path class="body" d="M24,-23 34,-17 34,4 24,-2Z" />
        <path class="side" d="M34,-17 46,-24 46,-3 34,4Z" />
        <path class="metal-line" d="M24,-17 20,-19 M42,-17 48,-14" />
        <ellipse
          class="wheel"
          cx="48"
          cy="-14"
          rx="3"
          ry="4"
          transform="rotate(-28 48 -14)"
        />
        <path class="seam" d="M-39,0 -31,4 -31,16 -39,12" />
      </g>

      <!-- Вертикально-фрезерный станок с Т-пазами стола и ручными маховиками. -->
      <g v-else-if="kind === 'milling'">
        <path class="dark" d="M-35,23 3,44 37,24 0,4Z" />
        <path class="top" d="M-36,16 -1,-4 38,17 3,37Z" />
        <path class="body" d="M-36,16 3,37 3,43 -36,22Z" />
        <path class="side" d="M3,37 38,17 38,23 3,43Z" />
        <path class="top" d="M-2,-59 17,-70 36,-59 17,-48Z" />
        <path class="body" d="M-2,-59 17,-48 17,21 -2,10Z" />
        <path class="side" d="M17,-48 36,-59 36,10 17,21Z" />
        <path class="blue" d="M23,-48 30,-52 30,5 23,9Z" />
        <path class="vent" d="M26,-39 32,-42 M26,-35 32,-38 M26,-31 32,-34" />
        <path class="dark" d="M0,-31 9,-26 9,14 0,9Z" />
        <path
          class="metal"
          d="M1,-29 4,-27 4,11 1,9Z M7,-26 9,-25 9,14 7,13Z"
        />
        <path class="top" d="M-15,-58 1,-67 18,-57 2,-48Z" />
        <path class="blue" d="M-15,-58 2,-48 2,-35 -15,-45Z" />
        <path class="blue-dark" d="M2,-48 18,-57 18,-44 2,-35Z" />
        <path class="top" d="M-25,-48 -11,-56 5,-47 -9,-39Z" />
        <path class="body" d="M-25,-48 -9,-39 -9,-26 -25,-35Z" />
        <path class="side" d="M-9,-39 5,-47 5,-34 -9,-26Z" />
        <path class="shaft" d="M-12,-29 -12,-18" />
        <path class="tool" d="M-12,-18 -12,-12" />
        <path class="metal-line" d="M-23,-35 -28,-29" />
        <ellipse class="wheel" cx="-28" cy="-29" rx="3" ry="4" />
        <path class="top" d="M-16,6 0,-3 13,4 -3,13Z" />
        <path class="blue" d="M-16,6 -3,13 -3,25 -16,18Z" />
        <path class="side" d="M-3,13 13,4 13,16 -3,25Z" />
        <path class="metal" d="M-39,-6 -19,-17 21,5 1,16Z" />
        <path
          class="side"
          d="M-39,-6 1,16 1,20 -39,-2Z M1,16 21,5 21,9 1,20Z"
        />
        <path class="vent" d="M-33,-9 7,13 M-28,-12 12,10 M-23,-15 17,7" />
        <path class="body" d="M-18,-12 -9,-17 1,-11 -8,-6 -8,-1 -18,-7Z" />
        <path class="metal-line" d="M-39,-2 -44,-5 M1,19 5,21 M-14,16 -21,12" />
        <ellipse
          class="wheel"
          cx="-44"
          cy="-5"
          rx="3.4"
          ry="4.5"
          transform="rotate(-28 -44 -5)"
        />
        <ellipse
          class="wheel"
          cx="6"
          cy="22"
          rx="3.4"
          ry="4.5"
          transform="rotate(-28 6 22)"
        />
        <path class="metal-line" d="M-46,-6 -42,-4 M4,21 8,23" />
      </g>

      <!-- Ленточнопильный станок: объёмная рама, полотно, тиски и роликовая подача. -->
      <g v-else-if="kind === 'cutting'">
        <path
          class="dark"
          d="M-44,19 -34,24 -34,30 -44,25Z M4,40 13,45 13,49 4,45Z M40,20 47,16 47,22 40,26Z"
        />
        <path class="top" d="M-47,-4 -14,-23 48,11 15,30Z" />
        <path class="body" d="M-47,-4 15,30 15,44 -47,10Z" />
        <path class="side" d="M15,30 48,11 48,25 15,44Z" />
        <path class="blue" d="M-47,5 15,39 15,44 -47,10Z" />
        <path class="seam" d="M-42,2 -24,12 -24,19 -42,9Z" />
        <path class="metal" d="M-42,-6 -17,-20 36,9 11,23Z" />
        <path class="dark" d="M-17,-23 6,-10 6,3 -17,-10Z" />
        <path class="top" d="M-20,-52 -9,-58 33,-35 22,-29Z" />
        <path
          class="blue"
          d="M-20,-52 22,-29 22,0 13,-5 13,-26 -11,-39 -11,-18 -20,-23Z"
        />
        <path class="blue-dark" d="M22,-29 33,-35 33,-6 22,0Z" />
        <path class="bevel" d="M-18,-49 20,-28 M20,-28 20,-3" />
        <path class="blade" d="M-10,-19 13,-6" />
        <path class="metal-line" d="M-7,-17 -7,-11 M10,-7 10,-1" />
        <path class="side" d="M24,-21 35,-27 40,-24 29,-18 29,-8 24,-11Z" />
        <ellipse
          class="metal"
          cx="36"
          cy="-19"
          rx="3.5"
          ry="5.5"
          transform="rotate(28 36 -19)"
        />
        <path class="metal" d="M-19,-8 -7,-15 2,-10 -10,-3 -10,3 -19,-2Z" />
        <path class="metal" d="M-4,1 8,-6 17,-1 5,6 5,12 -4,7Z" />
        <path class="shaft" d="M-32,-14 27,18" />
        <path class="shaft-highlight" d="M-31,-16 27,16" />
        <path
          class="roller"
          d="M-41,-1 -25,-10 M-33,4 -17,-5 M22,22 37,13 M30,26 45,17"
        />
        <path class="metal-line" d="M-9,2 -16,6" />
        <ellipse class="wheel" cx="-17" cy="6" rx="3" ry="4" />
        <path class="dark" d="M-38,7 -30,11 -30,16 -38,12Z" />
        <path class="screen" d="M-37,8 -31,11 -31,14 -37,11Z" />
      </g>

      <!-- Сварочная ячейка: сочленения робота, кабель, оснастка и перфорация стола. -->
      <g v-else-if="kind === 'welding'">
        <path
          class="side"
          d="M-39,-2 -34,1 -34,24 -39,21Z M0,18 5,21 5,43 0,40Z M36,1 41,-2 41,23 36,26Z"
        />
        <path class="metal-line" d="M-36,15 2,36 39,15" />
        <path
          class="dark"
          d="M-42,21 -34,25 -34,28 -42,24Z M-2,39 6,43 6,46 -2,42Z M35,25 42,21 42,24 35,28Z"
        />
        <path class="metal" d="M-44,-14 -9,-34 43,-5 8,15Z" />
        <path class="body" d="M-44,-14 8,15 8,21 -44,-8Z" />
        <path class="side" d="M8,15 43,-5 43,1 8,21Z" />
        <path class="seam" d="M-40,-8 5,17" />
        <g class="table-holes">
          <ellipse
            v-for="hole in weldingHoles"
            :key="hole.id"
            rx="0.9"
            ry="0.5"
            :cx="hole.x"
            :cy="hole.y"
          />
        </g>
        <path class="metal" d="M-27,-16 -16,-22 7,-9 -4,-3Z" />
        <path
          class="side"
          d="M-27,-16 -4,-3 -4,2 -27,-11Z M-4,-3 7,-9 7,-4 -4,2Z"
        />
        <path
          class="metal"
          d="M-21,-21 -15,-24 -11,-22 -17,-19 -17,-9 -21,-11Z M0,-9 6,-12 9,-10 3,-7 3,3 0,1Z"
        />
        <ellipse class="dark" cx="12" cy="-22" rx="9" ry="5" />
        <path class="side" d="M3,-24 21,-24 21,-20 Q12,-14 3,-20Z" />
        <ellipse class="metal" cx="12" cy="-24" rx="9" ry="5" />
        <path class="blue-dark" d="M7,-29 16,-34 21,-31 21,-23 12,-18 7,-21Z" />
        <path class="blue" d="M7,-29 2,-51 10,-55 16,-34Z" />
        <path class="blue-dark" d="M10,-55 14,-53 20,-32 16,-34Z" />
        <ellipse
          class="metal"
          cx="6"
          cy="-52"
          rx="6"
          ry="6.5"
          transform="rotate(-28 6 -52)"
        />
        <ellipse
          class="blue"
          cx="6"
          cy="-52"
          rx="3.5"
          ry="4"
          transform="rotate(-28 6 -52)"
        />
        <path class="blue" d="M8,-57 24,-65 32,-60 15,-51Z" />
        <path class="blue-dark" d="M15,-51 32,-60 32,-54 15,-45Z" />
        <path class="blue" d="M26,-61 32,-64 43,-44 36,-40Z" />
        <path
          class="blue-dark"
          d="M32,-64 36,-62 46,-43 43,-38 36,-40 43,-44Z"
        />
        <ellipse
          class="metal"
          cx="39"
          cy="-42"
          rx="5"
          ry="5.5"
          transform="rotate(-28 39 -42)"
        />
        <ellipse
          class="blue"
          cx="39"
          cy="-42"
          rx="2.8"
          ry="3.4"
          transform="rotate(-28 39 -42)"
        />
        <path class="metal" d="M37,-39 42,-36 32,-25 27,-28Z" />
        <path class="tool" d="M28,-27 23,-23 22,-19" />
        <path
          class="cable"
          d="M13,-26 Q-1,-37 2,-52 Q8,-66 26,-65 Q37,-64 43,-43 L33,-30"
        />
        <path
          class="blue-dark"
          d="M-40,-35 -30,-41 -20,-35 -30,-29 -30,-13 -40,-19Z"
        />
        <path class="body" d="M-30,-29 -20,-35 -20,-19 -30,-13Z" />
        <path class="screen" d="M-37,-31 -32,-28 -32,-24 -37,-27Z" />
        <path class="vent" d="M-37,-23 -32,-20 M-37,-21 -32,-18" />
        <path class="cable" d="M-20,-24 Q-12,-24 -8,-29 L2,-33" />
      </g>

      <!-- Стеллаж: силовая рама и объёмные контейнеры вместо плоских прямоугольников. -->
      <g v-else-if="kind === 'storage'">
        <path class="metal-line" d="M-20,-66 -20,1 M44,-31 44,36" />
        <path class="seam" d="M-20,-59 44,29 M44,-24 -20,-7" />
        <path
          class="top"
          d="M-44,-52 -20,-66 44,-31 20,-17Z M-44,-24 -20,-38 44,-3 20,11Z M-44,4 -20,-10 44,25 20,39Z"
        />
        <path
          class="blue"
          d="M-44,-52 20,-17 20,-13 -44,-48Z M-44,-24 20,11 20,15 -44,-20Z M-44,4 20,39 20,43 -44,8Z"
        />
        <path
          class="side"
          d="M20,-17 44,-31 44,-27 20,-13Z M20,11 44,-3 44,1 20,15Z M20,39 44,25 44,29 20,43Z"
        />
        <path
          class="top"
          d="M-36,-46 -24,-53 -8,-44 -20,-37Z M-9,-32 3,-39 18,-31 6,-24Z"
        />
        <path
          class="body"
          d="M-36,-46 -20,-37 -20,-27 -36,-36Z M-9,-32 6,-24 6,-13 -9,-21Z"
        />
        <path
          class="side"
          d="M-20,-37 -8,-44 -8,-34 -20,-27Z M6,-24 18,-31 18,-20 6,-13Z"
        />
        <path class="handle" d="M-31,-38 -26,-35 M-4,-23 1,-20" />
        <path
          class="top"
          d="M-37,-18 -25,-25 -6,-15 -18,-8Z M-5,-1 9,-9 29,2 15,10Z"
        />
        <path
          class="blue"
          d="M-37,-18 -18,-8 -18,1 -37,-9Z M-5,-1 15,10 15,19 -5,8Z"
        />
        <path
          class="blue-dark"
          d="M-18,-8 -6,-15 -6,-6 -18,1Z M15,10 29,2 29,11 15,19Z"
        />
        <path class="handle" d="M-30,-10 -24,-7 M2,7 8,10" />
        <path
          class="top"
          d="M-37,10 -22,1 -2,12 -17,21Z M2,31 18,22 35,31 19,40Z"
        />
        <path
          class="body"
          d="M-37,10 -17,21 -17,30 -37,19Z M2,31 19,40 19,47 2,38Z"
        />
        <path
          class="side"
          d="M-17,21 -2,12 -2,21 -17,30Z M19,40 35,31 35,38 19,47Z"
        />
        <path class="seam" d="M-31,7 -11,18 M8,28 25,37" />
        <path
          class="blue"
          d="M-46,-53 -42,-51 -42,12 -46,10Z M18,-18 22,-16 22,47 18,45Z"
        />
        <path class="metal-line" d="M-20,-66 -20,1 M44,-31 44,36" />
        <path
          class="bolt"
          d="M-44,-42 -44,-41 M-44,-14 -44,-13 M20,-6 20,-5 M20,22 20,23"
        />
        <path
          class="dark"
          d="M-49,10 -40,15 -40,18 -49,13Z M15,45 24,50 24,53 15,48Z"
        />
      </g>

      <!-- Сборочный пост: верстак с тумбой, инструментальной панелью и тисками. -->
      <g v-else-if="kind === 'assembly'">
        <path
          class="side"
          d="M-39,-1 -34,2 -34,27 -39,24Z M8,24 13,27 13,46 8,43Z M39,9 44,6 44,31 39,34Z"
        />
        <path class="metal-line" d="M-36,18 10,43 42,25" />
        <path class="body" d="M-8,12 7,20 7,41 -8,33Z" />
        <path class="side" d="M7,20 21,12 21,33 7,41Z" />
        <path class="seam" d="M-6,18 5,24 M-6,24 5,30 M-6,30 5,36" />
        <path class="handle" d="M-2,21 1,23 M-2,27 1,29 M-2,33 1,35" />
        <path class="metal-line" d="M-10,-40 -10,-14 M40,-12 40,15" />
        <path class="side" d="M-14,-60 43,-29 43,-4 -14,-35Z" />
        <path class="body" d="M-14,-60 40,-31 40,-6 -14,-35Z" />
        <path class="blue" d="M-14,-60 40,-31 40,-28 -14,-57Z" />
        <path
          class="vent"
          d="M-9,-52 -9,-51 M-1,-48 -1,-47 M7,-44 7,-43 M15,-39 15,-38 M23,-35 23,-34 M31,-31 31,-30 M-9,-44 -9,-43 M-1,-40 -1,-39 M7,-36 7,-35 M15,-31 15,-30 M23,-27 23,-26 M31,-23 31,-22"
        />
        <path
          class="tool"
          d="M-4,-48 -4,-36 M4,-44 4,-33 M13,-38 13,-28 M25,-32 25,-21"
        />
        <path
          class="metal-line"
          d="M-6,-49 -2,-46 M2,-45 6,-42 M11,-39 15,-37"
        />
        <path class="top" d="M-47,-14 -14,-33 48,1 15,20Z" />
        <path class="body" d="M-47,-14 15,20 15,26 -47,-8Z" />
        <path class="side" d="M15,20 48,1 48,7 15,26Z" />
        <path class="blue" d="M-47,-9 15,25 15,27 -47,-7Z" />
        <path class="metal" d="M-32,-13 -23,-18 -11,-11 -20,-6 -20,0 -32,-7Z" />
        <path
          class="blue-dark"
          d="M-30,-19 -25,-22 -23,-21 -23,-11 -30,-15Z M-16,-11 -11,-14 -9,-13 -9,-3 -16,-7Z"
        />
        <path class="metal-line" d="M-26,-5 -33,-1" />
        <ellipse class="wheel" cx="-33" cy="-1" rx="2.4" ry="3.5" />
        <path class="metal" d="M-6,-17 4,-23 19,-14 9,-8Z" />
        <path
          class="side"
          d="M-6,-17 9,-8 9,-4 -6,-13Z M9,-8 19,-14 19,-10 9,-4Z"
        />
        <path class="blue" d="M19,-3 28,-8 38,-2 29,3Z" />
        <path class="metal-line" d="M17,6 28,12 M21,4 24,6" />
        <path
          class="dark"
          d="M-42,24 -33,29 -33,32 -42,27Z M6,44 15,49 15,52 6,47Z"
        />
      </g>

      <!-- Нейтральный вид для оборудования с неизвестной или смешанной операцией. -->
      <g v-else>
        <path
          class="dark"
          d="M-34,2 -26,6 -26,12 -34,8Z M6,24 14,28 14,34 6,30Z M34,11 40,7 40,13 34,17Z"
        />
        <path class="top" d="M-38,-44 -11,-60 41,-31 14,-15Z" />
        <path class="body" d="M-38,-44 14,-15 14,29 -38,0Z" />
        <path class="side" d="M14,-15 41,-31 41,13 14,29Z" />
        <path
          class="blue"
          d="M-38,-42 14,-13 14,-8 -38,-37Z M-38,-5 14,24 14,29 -38,0Z"
        />
        <path class="blue-dark" d="M14,24 41,8 41,13 14,29Z" />
        <path
          class="seam"
          d="M-31,-32 6,-12 6,18 -31,-2Z M-13,-22 -13,8 M20,-14 35,-23 35,6 20,15Z"
        />
        <path class="handle" d="M-17,-12 -17,-4 M-9,-8 -9,0" />
        <path class="dark" d="M-28,-29 -19,-24 -19,-17 -28,-22Z" />
        <path class="screen" d="M-27,-27 -20,-23 -20,-19 -27,-23Z" />
        <path class="button-detail" d="M-27,-17 -26,-16 M-23,-15 -22,-14" />
        <path
          class="vent"
          d="M24,-8 31,-12 M24,-4 31,-8 M24,0 31,-4 M24,4 31,0"
        />
        <path class="seam" d="M-31,3 6,23" />
      </g>
    </g>
  </g>
</template>

<script setup lang="ts">
import { useId } from 'vue';
import type {
  EquipmentPreviewHole,
  EquipmentPreviewProps
} from './interfaces/equipment-preview';

defineProps<EquipmentPreviewProps>();

// Ссылки на материалы уникальны для каждого станка, в том числе в модалке превью.
const materialId = 'equipment-' + useId();
const materialPaint = {
  '--machine-body': 'url(#' + materialId + '-body)',
  '--machine-side': 'url(#' + materialId + '-side)',
  '--machine-metal': 'url(#' + materialId + '-metal)',
  '--machine-glass': 'url(#' + materialId + '-glass)',
  '--machine-blue': 'url(#' + materialId + '-blue)'
};

// Перфорация находится на плоскости стола в той же изометрии, что и оборудование.
/** Располагает отверстия на плоскости сварочного стола в общей изометрии. */
const weldingHoles = Array.from(
  { length: 24 },
  (_, index): EquipmentPreviewHole => {
    const column = index % 6;
    const row = Math.floor(index / 6);

    return {
      id: index,
      x: -33 + column * 9 + row * 6,
      y: -12 + column * 5 - row * 3.5
    };
  }
);
</script>

<style scoped>
.machine {
  --machine-light: var(--surface-overlay);
  --machine-neutral: color-mix(
    in srgb,
    var(--surface-overlay) 85%,
    var(--text-secondary)
  );
  --machine-shade: color-mix(
    in srgb,
    var(--surface-overlay) 65%,
    var(--text-secondary)
  );
  --machine-side-shade: color-mix(
    in srgb,
    var(--surface-overlay) 52%,
    var(--text-secondary)
  );
  --machine-steel: color-mix(
    in srgb,
    var(--surface-overlay) 42%,
    var(--text-secondary)
  );
  --machine-steel-dark: color-mix(
    in srgb,
    var(--text-secondary) 80%,
    var(--text-primary)
  );
  --machine-dark: color-mix(
    in srgb,
    var(--text-secondary) 30%,
    var(--text-primary)
  );

  stroke: color-mix(in srgb, var(--text-secondary) 45%, var(--surface-overlay));
  stroke-width: 0.65;
  stroke-linejoin: round;
  stroke-linecap: round;
}
.light-stop {
  stop-color: var(--machine-light);
}
.body-stop {
  stop-color: var(--machine-neutral);
}
.shade-stop {
  stop-color: var(--machine-shade);
}
.side-stop {
  stop-color: var(--machine-side-shade);
}
.metal-stop {
  stop-color: var(--machine-steel);
}
.metal-shade-stop {
  stop-color: var(--machine-steel-dark);
}
.glass-stop {
  stop-color: var(--text-secondary);
}
.dark-stop {
  stop-color: var(--machine-dark);
}
.blue-light-stop {
  stop-color: color-mix(in srgb, var(--text-link) 60%, var(--surface-overlay));
}
.blue-stop {
  stop-color: var(--text-link);
}
.blue-shade-stop {
  stop-color: color-mix(in srgb, var(--text-link) 75%, var(--text-primary));
}
.top {
  fill: var(--machine-light);
}
.body {
  fill: var(--machine-body);
}
.side {
  fill: var(--machine-side);
}
.metal {
  fill: var(--machine-metal);
}
.glass {
  fill: var(--machine-glass);
}
.blue {
  fill: var(--machine-blue);
}
.blue-dark {
  fill: color-mix(in srgb, var(--text-link) 75%, var(--text-primary));
}
.dark {
  fill: var(--machine-dark);
}
.screen {
  fill: color-mix(in srgb, var(--text-link) 60%, var(--text-primary));
}
.glass-reflection {
  fill: var(--surface-overlay);
  opacity: 0.13;
  stroke: none;
}
.screen-line {
  fill: none;
  stroke: var(--surface-brand);
  stroke-width: 0.6;
}
.seam {
  fill: none;
  stroke: var(--machine-steel);
  stroke-width: 0.55;
}
.bevel {
  fill: none;
  stroke: var(--machine-light);
  stroke-width: 0.8;
}
.vent {
  fill: none;
  stroke: var(--machine-steel-dark);
  stroke-width: 0.9;
}
.metal-line {
  fill: none;
  stroke: var(--machine-steel);
  stroke-width: 1.8;
}
.handle {
  fill: none;
  stroke: var(--machine-dark);
  stroke-width: 1.5;
}
.button-detail {
  fill: none;
  stroke: var(--text-secondary);
  stroke-width: 1.4;
}
.shaft {
  fill: none;
  stroke: var(--machine-steel);
  stroke-width: 6;
}
.shaft-highlight {
  fill: none;
  stroke: var(--machine-light);
  stroke-width: 1.3;
}
.rail {
  fill: none;
  stroke: var(--machine-steel);
  stroke-width: 2.8;
}
.tool {
  fill: none;
  stroke: var(--machine-dark);
  stroke-width: 2.4;
}
.jaw {
  fill: none;
  stroke: var(--machine-light);
  stroke-width: 2;
}
.wheel {
  fill: var(--machine-dark);
  stroke: var(--machine-steel);
  stroke-width: 1.5;
}
.blade {
  fill: none;
  stroke: var(--machine-steel-dark);
  stroke-width: 1.5;
}
.roller {
  fill: none;
  stroke: var(--machine-steel-dark);
  stroke-width: 3.2;
}
.cable {
  fill: none;
  stroke: var(--machine-dark);
  stroke-width: 1.3;
}
.table-holes {
  fill: var(--machine-steel-dark);
  stroke: none;
}
.bolt {
  fill: none;
  stroke: var(--machine-light);
  stroke-width: 1.5;
}
</style>
