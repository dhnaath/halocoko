import {ShoppingCart, X} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import {OrderOutputSection} from '@/src/components/OrderOutputSection';
import type {ProductItem, QuantityMap} from '@/src/types/halocoko';

interface AssistiveOrderBubbleProps {
  isOpen: boolean;
  storeName: string;
  products: ProductItem[];
  quantities: QuantityMap;
  totalDus: number;
  outputText: string;
  copyStatus: string;
  confirmResetOpen: boolean;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  onOpen: () => void;
  onClose: () => void;
  onSetQuantity: (productId: string, value: number) => void;
  onCopy: () => void;
  onRequestReset: () => void;
  onConfirmReset: () => void;
  onCancelReset: () => void;
}

const BUBBLE_SIZE = 60;
const EDGE_MARGIN = 12;

function getBottomClearance() {
  return window.innerWidth < 1024 ? 80 : 18;
}

function clampPosition(x: number, y: number) {
  const maxX = Math.max(EDGE_MARGIN, window.innerWidth - BUBBLE_SIZE - EDGE_MARGIN);
  const maxY = Math.max(
    EDGE_MARGIN,
    window.innerHeight - BUBBLE_SIZE - getBottomClearance(),
  );
  return {
    x: Math.min(Math.max(EDGE_MARGIN, x), maxX),
    y: Math.min(Math.max(EDGE_MARGIN, y), maxY),
  };
}

export function AssistiveOrderBubble({
  isOpen,
  storeName,
  products,
  quantities,
  totalDus,
  outputText,
  copyStatus,
  confirmResetOpen,
  textareaRef,
  onOpen,
  onClose,
  onSetQuantity,
  onCopy,
  onRequestReset,
  onConfirmReset,
  onCancelReset,
}: AssistiveOrderBubbleProps) {
  const bubbleRef = useRef<HTMLButtonElement | null>(null);
  const posRef = useRef<{x: number; y: number} | null>(null);
  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startPosX: number;
    startPosY: number;
  }>({
    active: false,
    moved: false,
    pointerId: -1,
    startClientX: 0,
    startClientY: 0,
    startPosX: 0,
    startPosY: 0,
  });

  const [isDragging, setIsDragging] = useState(false);

  const applyTransform = useCallback((x: number, y: number) => {
    const el = bubbleRef.current;
    if (!el) return;
    el.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
  }, []);

  useLayoutEffect(() => {
    if (isOpen) return;
    const target = posRef.current
      ? clampPosition(posRef.current.x, posRef.current.y)
      : clampPosition(
          window.innerWidth - BUBBLE_SIZE - EDGE_MARGIN,
          window.innerHeight - BUBBLE_SIZE - getBottomClearance(),
        );
    posRef.current = target;
    applyTransform(target.x, target.y);
  }, [isOpen, applyTransform]);

  useEffect(() => {
    const handleResize = () => {
      if (!posRef.current) return;
      const clamped = clampPosition(posRef.current.x, posRef.current.y);
      const snapLeft =
        clamped.x + BUBBLE_SIZE / 2 < window.innerWidth / 2
          ? EDGE_MARGIN
          : Math.max(EDGE_MARGIN, window.innerWidth - BUBBLE_SIZE - EDGE_MARGIN);
      const next = {x: snapLeft, y: clamped.y};
      posRef.current = next;
      applyTransform(next.x, next.y);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [applyTransform]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const current =
      posRef.current ??
      clampPosition(
        window.innerWidth - BUBBLE_SIZE - EDGE_MARGIN,
        window.innerHeight - BUBBLE_SIZE - getBottomClearance(),
      );
    posRef.current = current;

    dragRef.current = {
      active: true,
      moved: false,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startPosX: current.x,
      startPosY: current.y,
    };
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture errors on unsupported browsers
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startClientX;
    const dy = e.clientY - drag.startClientY;
    if (!drag.moved && Math.hypot(dx, dy) > 6) {
      drag.moved = true;
    }

    if (!drag.moved) return;

    const next = clampPosition(drag.startPosX + dx, drag.startPosY + dy);
    posRef.current = next;
    applyTransform(next.x, next.y);
  };

  const finishDrag = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    drag.active = false;
    setIsDragging(false);

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore pointer release errors
    }

    if (!drag.moved) {
      onOpen();
      return;
    }

    const current = posRef.current;
    if (!current) return;
    const clamped = clampPosition(current.x, current.y);
    const snappedX =
      clamped.x + BUBBLE_SIZE / 2 < window.innerWidth / 2
        ? EDGE_MARGIN
        : Math.max(EDGE_MARGIN, window.innerWidth - BUBBLE_SIZE - EDGE_MARGIN);
    const snapped = {x: snappedX, y: clamped.y};
    posRef.current = snapped;
    applyTransform(snapped.x, snapped.y);
  };

  return (
    <>
      {!isOpen && (
        <button
          ref={bubbleRef}
          type="button"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          aria-label={`Buka hasil teks WhatsApp, ${totalDus} dus dipilih. Seret untuk memindahkan posisi.`}
          className={`fixed top-0 left-0 z-40 w-[60px] h-[60px] rounded-[18px] bg-[#2c0913]/85 hover:bg-[#3d0e1c]/95 backdrop-blur-md border border-white/25 shadow-[0_10px_28px_rgba(44,9,19,0.36)] flex items-center justify-center touch-none select-none cursor-grab active:cursor-grabbing focus-visible:outline-3 focus-visible:outline-[#6da5ff] ${
            isDragging
              ? 'scale-105 transition-none'
              : 'transition-[transform,background-color] duration-200 ease-out active:scale-95'
          }`}
        >
          <span
            className="w-10 h-10 rounded-full bg-white/15 border border-white/25 flex items-center justify-center"
            aria-hidden="true"
          >
            <span className="w-7 h-7 rounded-full bg-white/95 text-[#7c1230] flex items-center justify-center shadow-xs">
              <ShoppingCart className="w-4 h-4" />
            </span>
          </span>

          {totalDus > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[24px] h-[24px] px-1.5 rounded-lg bg-[#b90b3b] border-2 border-white text-white text-[11px] font-extrabold tabular-nums flex items-center justify-center shadow-xs">
              {totalDus}
            </span>
          )}
        </button>
      )}

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2.5 sm:p-5 bg-[#2a0710]/55 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="popup-order-title"
          onClick={onClose}
        >
          <div
            className="w-full max-w-lg max-h-[88vh] flex flex-col rounded-2xl border border-[#f1dbe2] bg-[#faf6f7] shadow-[0_20px_60px_rgba(42,7,16,0.38)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 bg-white border-b border-[#f1dbe2] shrink-0">
              <div className="min-w-0">
                <h2
                  id="popup-order-title"
                  className="text-sm sm:text-base font-extrabold text-[#7c1230] m-0 truncate"
                >
                  {storeName.trim() || 'Ringkasan & Teks WA'}
                </h2>
                <p className="text-xs text-[#70515a] m-0 tabular-nums">
                  {totalDus} Dus siap disalin / kirim WhatsApp
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup pop up hasil teks"
                className="min-w-[40px] min-h-[40px] rounded-xl border border-[#eadce0] bg-[#fff8fa] hover:bg-[#ffecef] text-[#3b101b] flex items-center justify-center cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#6da5ff]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-y-auto p-3 sm:p-4">
              <OrderOutputSection
                products={products}
                quantities={quantities}
                totalDus={totalDus}
                outputText={outputText}
                copyStatus={copyStatus}
                confirmResetOpen={confirmResetOpen}
                textareaRef={textareaRef}
                onSetQuantity={onSetQuantity}
                onCopy={onCopy}
                onRequestReset={onRequestReset}
                onConfirmReset={onConfirmReset}
                onCancelReset={onCancelReset}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
