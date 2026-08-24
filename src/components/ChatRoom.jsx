export default function ChatRoom() {
  const flowers = [
    { left: "8%",  color: "#f28ba0", delay: "0s",   scale: 0.9 },
    { left: "20%", color: "#ffd166", delay: "0.4s", scale: 1.1 },
    { left: "33%", color: "#c792ea", delay: "0.9s", scale: 0.85 },
    { left: "47%", color: "#f28ba0", delay: "0.2s", scale: 1.0 },
    { left: "60%", color: "#8ecae6", delay: "1.1s", scale: 0.95 },
    { left: "73%", color: "#ffd166", delay: "0.6s", scale: 1.05 },
    { left: "86%", color: "#c792ea", delay: "1.4s", scale: 0.9 },
  ];

  const butterflies = [
    { top: "20%", delay: "0s", duration: "9s" },
    { top: "35%", delay: "3s", duration: "11s" },
  ];

  return (
    <div className="relative bg-zinc-900 border border-gray-700 p-6 rounded-xl shadow-lg max-w-xl mx-auto mt-5 overflow-hidden">
      <h2 className="text-2xl font-bold text-center mb-4 text-white"></h2>

      <div className="relative h-72 rounded-lg border border-gray-700 overflow-hidden bg-gradient-to-b from-[#bfe8f9] via-[#d7f2e3] to-[#eaf7d9]">
        {/* Matahari lembut */}
        <div className="absolute top-5 right-8 w-14 h-14 rounded-full bg-[#fff2b0] shadow-[0_0_30px_10px_rgba(255,230,150,0.6)] animate-glow" />

        {/* Awan */}
        <div className="absolute top-8 left-10 w-16 h-6 bg-white/80 rounded-full blur-[1px] animate-drift" />
        <div className="absolute top-14 left-24 w-10 h-5 bg-white/70 rounded-full blur-[1px] animate-drift" style={{ animationDelay: "2s", animationDuration: "16s" }} />

        {/* Kupu-kupu */}
        {butterflies.map((b, i) => (
          <div
            key={i}
            className="absolute animate-flutter"
            style={{ top: b.top, left: "-8%", animationDelay: b.delay, animationDuration: b.duration }}
          >
            <svg width="20" height="16" viewBox="0 0 20 16">
              <g className="animate-wing">
                <ellipse cx="6" cy="8" rx="6" ry="5" fill="#f28ba0" opacity="0.9" />
                <ellipse cx="14" cy="8" rx="6" ry="5" fill="#8ecae6" opacity="0.9" />
              </g>
              <rect x="9" y="4" width="2" height="9" rx="1" fill="#4a3b2a" />
            </svg>
          </div>
        ))}

        {/* Rerumputan bawah */}
        <svg viewBox="0 0 400 60" preserveAspectRatio="none" className="absolute bottom-0 left-0 w-full h-16">
          <path d="M0,60 L0,25 Q100,5 200,22 T400,15 L400,60 Z" fill="#8fc76b" />
        </svg>

        {/* Bunga-bunga */}
        <div className="absolute bottom-0 left-0 w-full h-24 flex items-end">
          {flowers.map((f, i) => (
            <div
              key={i}
              className="absolute bottom-2 animate-sway origin-bottom"
              style={{ left: f.left, animationDelay: f.delay, transform: `scale(${f.scale})` }}
            >
              <svg width="24" height="46" viewBox="0 0 24 46">
                <line x1="12" y1="46" x2="12" y2="18" stroke="#4c9a4c" strokeWidth="2.5" />
                <path d="M12 30 Q4 26 6 34" stroke="#4c9a4c" strokeWidth="2" fill="none" />
                <g transform="translate(12,12)">
                  {[0, 72, 144, 216, 288].map((deg) => (
                    <ellipse
                      key={deg}
                      cx="0" cy="-7" rx="4.5" ry="7"
                      fill={f.color}
                      transform={`rotate(${deg})`}
                    />
                  ))}
                  <circle cx="0" cy="0" r="4" fill="#fff3b0" />
                </g>
              </svg>
            </div>
          ))}
        </div>
      </div>

      <p className="text-sm text-gray-400 text-center mt-4">
        Have a nice day!🌸 🦋 
      </p>

      <style>{`
        @keyframes sway {
          0%, 100% { rotate: -4deg; }
          50% { rotate: 4deg; }
        }
        @keyframes drift {
          0% { transform: translateX(0); }
          100% { transform: translateX(30px); }
        }
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 30px 10px rgba(255,230,150,0.6); }
          50% { box-shadow: 0 0 40px 16px rgba(255,230,150,0.85); }
        }
        @keyframes flutter {
          0%   { transform: translate(0, 0); }
          25%  { transform: translate(90px, -14px); }
          50%  { transform: translate(180px, 6px); }
          75%  { transform: translate(270px, -10px); }
          100% { transform: translate(380px, 0); }
        }
        @keyframes wing {
          0%, 100% { transform: scaleX(1); }
          50% { transform: scaleX(0.6); }
        }
        .animate-sway { animation: sway 3s ease-in-out infinite; transform-box: fill-box; }
        .animate-drift { animation: drift 12s ease-in-out infinite alternate; }
        .animate-glow { animation: glow 4s ease-in-out infinite; }
        .animate-flutter { animation: flutter linear infinite; }
        .animate-wing { animation: wing 0.3s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }

        @media (prefers-reduced-motion: reduce) {
          .animate-sway, .animate-drift, .animate-glow, .animate-flutter, .animate-wing {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}