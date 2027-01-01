import { useEffect, useRef, useState } from "react";

export function useRong(macDinh = 640) {
  const ref = useRef<HTMLDivElement>(null);
  const [rong, setRong] = useState(macDinh);
  useEffect(() => {
    if (!ref.current) return;
    const theoDoi = new ResizeObserver(([o]) => setRong(Math.max(240, Math.round(o.contentRect.width))));
    theoDoi.observe(ref.current);
    return () => theoDoi.disconnect();
  }, []);
  return { ref, rong };
}
