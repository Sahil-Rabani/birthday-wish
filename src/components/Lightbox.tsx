import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export function Lightbox({ images, index, onClose, onChange }: {
  images: string[]; index: number; onClose: () => void; onChange: (index: number) => void;
}) {
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") onChange((index + 1) % images.length);
      if (event.key === "ArrowLeft") onChange((index - 1 + images.length) % images.length);
    };
    document.addEventListener("keydown", handler);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", handler); document.body.style.overflow = ""; };
  }, [index, images.length, onClose, onChange]);

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-[90] flex items-center justify-center bg-[#1b1020]/90 p-4 backdrop-blur-xl"
        onClick={onClose} role="dialog" aria-modal="true" aria-label="Memory photo viewer">
        <button onClick={onClose} className="absolute right-5 top-5 rounded-full bg-white/10 p-3 text-white" aria-label="Close photo"><X /></button>
        <button onClick={(e) => { e.stopPropagation(); onChange((index - 1 + images.length) % images.length); }}
          className="absolute left-3 rounded-full bg-white/10 p-3 text-white md:left-8" aria-label="Previous photo"><ChevronLeft /></button>
        <motion.img key={images[index]} initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          src={images[index]} alt={`Birthday memory ${index + 1}`} className="max-h-[82vh] max-w-[88vw] rounded-2xl object-contain shadow-2xl"
          onClick={(e) => e.stopPropagation()} />
        <button onClick={(e) => { e.stopPropagation(); onChange((index + 1) % images.length); }}
          className="absolute right-3 rounded-full bg-white/10 p-3 text-white md:right-8" aria-label="Next photo"><ChevronRight /></button>
      </motion.div>
    </AnimatePresence>
  );
}
