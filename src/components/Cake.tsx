import { motion } from "framer-motion";
import { useState } from "react";
import { Sparkles } from "lucide-react";

export function Cake({ onWish }: { onWish?: () => void }) {
  const [blown, setBlown] = useState(false);
  const makeWish = () => {
    if (blown) return;
    setBlown(true);
    onWish?.();
  };
  return (
    <div className="flex flex-col items-center">
      <motion.div initial={{ scale: 0.85, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true }} className="cake-wrap" aria-label="Animated birthday cake">
        <div className="cake-candles">
          {[0, 1, 2].map((i) => (
            <div className="candle" key={i} style={{ left: `${25 + i * 25}%` }}>
              {!blown && <motion.div className="flame" animate={{ scaleY: [1, 1.15, 0.9, 1], rotate: [-2, 3, -2] }}
                transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }} />}
              {blown && <motion.div initial={{ opacity: 1, y: -2 }} animate={{ opacity: 0, y: -30 }} className="smoke" />}
            </div>
          ))}
        </div>
        <div className="cake-top"><div className="cake-drip" /></div>
        <div className="cake-base"><span /><span /><span /></div>
        <div className="cake-plate" />
      </motion.div>
      <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={makeWish}
        disabled={blown} className="gold-button mt-8">
        {blown ? <><Sparkles size={18} /> Wish made!</> : <>Make a Wish! <span>🌟</span></>}
      </motion.button>
      <motion.p key={String(blown)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        className="mt-5 min-h-14 text-center font-display text-2xl italic text-beige/75">
        {blown ? "May all your beautiful wishes come true!" : "Close your eyes, make a wish, and blow."}
      </motion.p>
    </div>
  );
}
