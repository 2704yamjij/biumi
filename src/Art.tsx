import { Recycle } from "lucide-react";

function Face({ x, y, angry }: { x: number; y: number; angry: boolean }) {
  if (angry)
    return (
      <g
        transform={`translate(${x} ${y})`}
        stroke="#280e13"
        strokeLinecap="round"
        fill="none"
      >
        {[-1, 1].map((i) => (
          <g key={i} transform={`scale(${i} 1)`}>
            <path d="M9 -4L32 -13" strokeWidth="6" />
            <ellipse cx="21" cy="2" rx="5" ry="7" fill="#280e13" />
            <path d="M26 13l4-5m3 5 4-5" stroke="#bc3428" strokeWidth="3" />
          </g>
        ))}
        <path d="M-10 16Q0 3 10 16" strokeWidth="5" />
        <path
          d="M34 -37q1 10-10 10m28 0q-10 0-10-10m0 28q0-10 10-10m-28 0q10 0 10 10"
          stroke="#ec281b"
          strokeWidth="5"
        />
      </g>
    );
  return (
    <g transform={`translate(${x} ${y})`} fill="#133f35">
      {[-1, 1].map((i) => (
        <g key={i}>
          <ellipse cx={i * 20} rx="3.5" ry="5.5" />
          <ellipse fill="#ff9e81" cx={i * 29} cy="9" rx="7" ry="4" />
        </g>
      ))}
      <path
        d="M-7 5q7 12 14 0"
        fill="none"
        stroke="#133f35"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </g>
  );
}

export function Landscape({ angry = false }: { angry?: boolean }) {
  return (
    <div className="scene" aria-hidden="true">
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1440 440"
        preserveAspectRatio="none"
      >
        {angry && (
          <g>
            <circle cx="218" cy="111" r="60" fill="#ff6b47" />
            <path
              d="M0 105Q180 63 359 49L386 63 418 45 Q833 5 1020 43L1063 81 1081 56Q1270 67 1440 119"
              stroke="#ff9375"
              opacity=".7"
              strokeWidth="3"
              fill="none"
            />
            <path
              fill="#ffad80"
              d="M325 0L388 59 352 95 380 91 324 175 391 83 369 86 400 60 458 75 398 52 368 0ZM1008 0L1063 80 1110 97 1088 108 1170 158 1101 107 1126 96 1075 73 1115 23 1065 63 1040 0Z"
            />
            <path
              fill="#392331"
              d="M0 158l65-20v31l49-22v39l76-19v146H0ZM24 178L31 77h29l5 101ZM107 193l7-88h23l6 88Z"
            />
            <path
              fill="#251f2b"
              opacity=".8"
              d="M32 73Q-6 22 74 22Q95-25 228 0Q205 50 120 44Q65 41 58 73ZM115 101Q95 60 169 63Q179 34 300 52Q261 88 179 84Q150 83 136 101Z"
            />
            <path
              fill="#301e29"
              d="M1340 292l14-115-53-54-4-49 14 44 44 31 14-70 3 54 38-20 20-40-12 51-48 30 5 138ZM1252 287l12-88-42-28-10-38 18 31 34 20 5-52 5 59 31-24-29 41 3 79Z"
            />
          </g>
        )}
        <path
          fill="#fff"
          opacity={angry ? 0 : 0.88}
          d="M94 108q0-21 29-22c7-48 76-46 83 2q31-5 35 20Z M1110 80q4-16 22-15c6-36 57-36 64 0q22-2 25 15Z M1298 165q2-14 19-13c7-31 48-25 49 1q20-1 20 12Z"
        />
        <path
          fill="#c7f0db"
          d="M0 264Q170 245 383 360T830 407Q1110 357 1440 235V440H0Z"
        />
        <path
          fill="#a4e6bf"
          d="M0 304Q211 301 419 402Q764 473 1116 374T1440 300V440H0Z"
        />
        <path
          fill="#80d8a6"
          d="M0 362Q150 329 413 440H0M1440 348Q1259 350 1025 440H1440"
        />
      </svg>
      {[false, true].map((right) => (
        <svg
          key={String(right)}
          className={right ? "rightArt" : "leftArt"}
          viewBox="0 0 400 315"
        >
          <g transform={right ? "translate(400) scale(-1 1)" : ""}>
            <path
              fill="#62c999"
              d="M0 128Q54 98 64 180Q117 143 137 228L0 275Z"
            />
            <path
              fill="#32ad79"
              d="M0 170Q62 162 71 225Q105 184 148 265L0 287Z"
            />
            <path
              stroke="#a2efae"
              fill="none"
              strokeWidth="4"
              strokeLinecap="round"
              d="M26 196l32 67m-14-37 6-24m-3 37-23-8"
            />
            <ellipse
              cx="205"
              cy="274"
              rx="130"
              ry="10"
              fill="#47b581"
              opacity=".5"
            />
            {[
              [74, 257],
              [321, 286],
              [42, 281],
            ].map(([x, y], i) => (
              <g
                key={x}
                transform={`translate(${x} ${y}) scale(${i === 2 ? 0.65 : 1})`}
              >
                <path d="M0 0v17m0-4-8-6" stroke="#1b9e68" strokeWidth="3" />
                {[0, 72, 144, 216, 288].map((a) => (
                  <circle
                    key={a}
                    transform={`rotate(${a})`}
                    cy="-6"
                    r="5"
                    fill={i === 1 ? "white" : "#ffe264"}
                  />
                ))}
                <circle r="4" fill="#ffac34" />
              </g>
            ))}
          </g>
          {right ? (
            <g>
              <g
                stroke="#137554"
                strokeWidth="11"
                fill="none"
                strokeLinecap="round"
              >
                <path d="M149 181q-45 20-64-33m178 36q44 19 26 53" />
              </g>
              <path
                stroke="#32b276"
                strokeWidth="4"
                strokeLinecap="round"
                d="M63 154l-13-2m19-14-11-10m26 2-2-12"
              />
              <rect
                x="157"
                y="238"
                width="26"
                height="39"
                rx="11"
                fill="#184d42"
              />
              <rect
                x="248"
                y="238"
                width="26"
                height="39"
                rx="11"
                fill="#184d42"
              />
              <path
                d="M132 107H292L276 250Q275 260 264 260H159Q149 260 148 249Z"
                fill="#0d9964"
              />
              <path
                d="M127 107H265L252 249Q251 260 240 260H151Q141 260 140 249Z"
                fill="#32c782"
              />
              <path d="M139 124h116l-1 11H140" fill="#1ab573" />
              <Face x={196} y={163} angry={angry} />
              <Recycle
                x={173}
                y={194}
                size={47}
                color="white"
                strokeWidth={2.5}
              />
              <path d="M209 94Q198 47 159 48Q161 86 209 94" fill="#48ba68" />
              <path d="M205 94Q201 38 263 32Q259 81 205 94" fill="#83d453" />
              <path
                d="M207 97q2-27 30-46"
                stroke="#2da461"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
              />
              <rect
                x="137"
                y="85"
                width="148"
                height="30"
                rx="15"
                fill="#16ae6c"
              />
              <rect
                x="115"
                y="99"
                width="189"
                height="24"
                rx="9"
                fill="#098960"
              />
              <rect
                x="115"
                y="99"
                width="159"
                height="24"
                rx="9"
                fill="#1dbc73"
              />
            </g>
          ) : (
            <g>
              <path fill="#be783a" d="M120 168l37-32h116l25 34Z" />
              <g transform="translate(107 44) rotate(-16 50 100)">
                <Bottle />
              </g>
              <g transform="rotate(14 243 159)">
                <rect
                  x="205"
                  y="81"
                  width="71"
                  height="113"
                  rx="5"
                  fill="#c4d6d8"
                />
                <rect
                  x="196"
                  y="87"
                  width="73"
                  height="113"
                  rx="5"
                  fill="#fff"
                />
                <path
                  stroke="#bbd6db"
                  strokeWidth="6"
                  d="M207 104h50m-50 12h50m-50 12h31"
                />
              </g>
              <path d="M119 164h178v93l-36 16H126q-7 0-7-7" fill="#d99546" />
              <path fill="#ffbe64" d="M119 164h142v109H126q-7 0-7-7" />
              <path d="M119 164h142l-21 34H95Z" fill="#eb9e47" />
              <path d="M119 164h142l-23 27H95Z" fill="#ffdb95" />
              <path d="M261 164h36l23 25h-36Z" fill="#ecab53" />
              <Face x={190} y={224} angry={angry} />
            </g>
          )}
          <path
            fill="#ffca42"
            d="M321 95q1 14 13 16-12 2-13 16-2-14-14-16 12-2 14-16M103 50q1 10 10 12-9 1-10 12-2-11-10-12 9-2 10-12"
          />
        </svg>
      ))}
    </div>
  );
}

function Bottle() {
  return (
    <g>
      <path
        fill="#79c9f4"
        d="M35 21h30v16c0 12 20 14 20 34v65q0 11-11 11H26q-11 0-11-11V71c0-20 20-22 20-34Z"
      />
      <rect x="30" y="4" width="40" height="24" rx="5" fill="#357ee0" />
      <path
        stroke="#c4eeff"
        strokeWidth="7"
        strokeLinecap="round"
        d="M29 68q0-7 9-13m-9 64v12"
      />
      <rect x="14" y="78" width="72" height="33" rx="4" fill="#eefaff" />
    </g>
  );
}

export function Item({ index }: { index: number }) {
  return (
    <svg aria-hidden="true" width="76" height="76" viewBox="0 0 100 100">
      {
        [
          <g transform="rotate(17 50 50) translate(21 6) scale(.58)">
            <Bottle />
          </g>,
          <g>
            <path fill="#e89d49" d="M10 33l40-19 40 19v42L50 94 10 75Z" />
            <path fill="#ffc675" d="M10 33l40-19 40 19-40 19Z" />
            <path fill="#cd7b34" d="M50 52l40-19v42L50 94Z" />
            <path fill="#ffedd0" d="M27 25l13-6 39 19v18l-13 6V44Z" />
            <path stroke="#ac652b" strokeWidth="4" d="M18 66l14 7" />
          </g>,
          <g transform="rotate(-15 50 50)">
            <path
              d="M40 16h20v23c0 8 14 8 14 23v24q0 6-6 6H32q-6 0-6-6V62c0-15 14-15 14-23Z"
              fill="#30b57b"
            />
            <rect x="37" y="9" width="26" height="10" rx="3" fill="#08795b" />
            <path
              stroke="#9aebbe"
              strokeWidth="5"
              strokeLinecap="round"
              d="M47 26v11M35 60v20"
            />
            <circle fill="#e9ffdc" cx="51" cy="69" r="13" />
          </g>,
          <g transform="rotate(14 50 50)">
            <rect x="24" y="17" width="52" height="73" rx="9" fill="#acbcca" />
            <rect x="22" y="25" width="56" height="58" rx="6" fill="#fa715d" />
            <path fill="#fff2da" d="M22 58q25 6 56-22v15Q51 73 22 69Z" />
            <ellipse cx="50" cy="18" rx="25" ry="7" fill="#d2dce6" />
            <ellipse cx="54" cy="18" rx="10" ry="3" fill="#8393a6" />
          </g>,
          <g transform="rotate(10 50 50)">
            <path
              fill="#ab98e9"
              d="M16 12h17v18q17 8 34 0V12h17v74q-32 10-68 0Z"
            />
            <path fill="#d4c8ff" d="M16 12h9v58l-9 16m68-74h-8v58l8 16" />
            <path
              d="M40 55v5m19-5v5m-14 5q5 7 10 0"
              fill="none"
              stroke="white"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>,
          <g transform="rotate(-12 50 50)">
            <path
              d="M50 32Q15 17 13 52Q17 95 50 89Q83 95 87 52Q85 17 50 32"
              fill="#ff7650"
            />
            <path
              d="M51 38L45 13"
              stroke="#995c38"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path fill="#5db449" d="M51 28Q54 5 81 10Q77 32 51 28" />
            <path
              stroke="#ffce9a"
              d="M27 54q0-9 9-12"
              strokeWidth="6"
              strokeLinecap="round"
              fill="none"
            />
          </g>,
        ][index]
      }
    </svg>
  );
}
