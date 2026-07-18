"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import createGlobe, { type COBEOptions } from "cobe"
import { useMotionValue, useSpring } from "framer-motion"

import {
  clusterGlobeLabels,
  getGlobeProjectionRadius,
  projectGlobeLocation,
} from "@/lib/globe-projection"
import { cn } from "@/lib/utils"

const MOVEMENT_DAMPING = 1400

type GlobeMarkerLabel = {
  location: [number, number]
  label: string
  flag: string
}

type LabelPosition = GlobeMarkerLabel & {
  x: number
  y: number
  visible: boolean
}

const GLOBE_CONFIG: COBEOptions = {
  width: 1000,
  height: 1000,
  onRender: () => {},
  devicePixelRatio: 2.0,
  phi: 6.28,
  theta: 0.5,
  dark: 0.15,
  diffuse: 3,
  mapSamples: 22000,
  mapBrightness: 3.5,
  mapBaseBrightness: 0,
  scale: 1.2,
  offset: [0, 0],
  baseColor: [0.92, 0.96, 1],
  markerColor: [16 / 255, 185 / 255, 129 / 255],
  glowColor: [1, 1, 1],
  markers: [
    { location: [51.5072, -0.1276], size: 0.07 }, // London, UK
    { location: [53.4808, -2.2426], size: 0.055 }, // Manchester, UK
    { location: [52.4862, -1.8904], size: 0.048 }, // Birmingham, UK
    { location: [21.0285, 105.8542], size: 0.06 }, // Hanoi, Vietnam
    { location: [10.8231, 106.6297], size: 0.06 }, // Ho Chi Minh, Vietnam
    { location: [39.9042, 116.4074], size: 0.055 }, // Beijing, China
    { location: [31.2304, 121.4737], size: 0.055 }, // Shanghai, China
    { location: [22.3193, 114.1694], size: 0.05 }, // Hong Kong
    { location: [40.7128, -74.006], size: 0.018 }, // NY (context)
    { location: [-33.8688, 151.2093], size: 0.018 }, // Sydney (context)
  ],
}

export function Globe({
  className,
  config = GLOBE_CONFIG,
  markerLabels = [],
}: {
  className?: string
  config?: COBEOptions
  markerLabels?: GlobeMarkerLabel[]
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isSupported, setIsSupported] = useState(true)
  const [isInViewport, setIsInViewport] = useState(true)
  const [labelPositions, setLabelPositions] = useState<LabelPosition[]>([])
  const phiRef = useRef(config.phi)
  const widthRef = useRef(0)
  const frameRef = useRef(0)
  const pointerInteracting = useRef<number | null>(null)
  const pointerInteractionMovement = useRef(0)
  const labelClusters = useMemo(
    () => clusterGlobeLabels(labelPositions),
    [labelPositions],
  )

  const r = useMotionValue(0)
  const rs = useSpring(r, {
    mass: 1,
    damping: 30,
    stiffness: 100,
  })

  const updatePointerInteraction = (value: number | null) => {
    pointerInteracting.current = value
    if (canvasRef.current) {
      canvasRef.current.style.cursor = value !== null ? "grabbing" : "grab"
    }
  }

  const updateMovement = (clientX: number) => {
    if (pointerInteracting.current !== null) {
      const delta = clientX - pointerInteracting.current
      pointerInteractionMovement.current = delta
      r.set(r.get() + delta / MOVEMENT_DAMPING)
    }
  }

  // Viewport Observer
  useEffect(() => {
    if (!canvasRef.current) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInViewport(entry.isIntersecting)
      },
      { threshold: 0 }
    )

    observer.observe(canvasRef.current)

    return () => {
      observer.disconnect()
    }
  }, [])

  // Globe Setup
  useEffect(() => {
    const supportsCanvas = typeof HTMLCanvasElement !== "undefined" &&
      Boolean(document.createElement("canvas").getContext("2d"))
    setIsSupported(supportsCanvas)

    if (!supportsCanvas || !isInViewport) return

    const onResize = () => {
      if (canvasRef.current) {
        widthRef.current = canvasRef.current.offsetWidth
      }
    }

    window.addEventListener("resize", onResize)
    onResize()

    const projectLabels = (phi: number) => {
      if (markerLabels.length === 0) return

      setLabelPositions(markerLabels.map((marker) => {
        const theta = config.theta ?? 0
        const { viewX, viewY, visible } = projectGlobeLocation(
          marker.location,
          phi,
          theta,
        )
        const projectionRadius = getGlobeProjectionRadius(config.scale)

        return {
          ...marker,
          x: 50 + viewX * projectionRadius,
          y: 50 - viewY * projectionRadius,
          visible,
        }
      }))
    }

    const globe = createGlobe(canvasRef.current!, {
      ...config,
      width: widthRef.current * 2,
      height: widthRef.current * 2,
      onRender: (state) => {
        if (!pointerInteracting.current) phiRef.current += 0.003
        const phi = phiRef.current + rs.get()
        state.phi = phi
        state.width = widthRef.current * 2
        state.height = widthRef.current * 2
        frameRef.current += 1
        if (frameRef.current % 3 === 0) {
          projectLabels(phi)
        }
      },
    })

    setTimeout(() => {
      if (canvasRef.current) {
        canvasRef.current.style.opacity = "1"
      }
    }, 0)

    return () => {
      globe.destroy()
      window.removeEventListener("resize", onResize)
    }
  }, [rs, config, isInViewport, markerLabels])

  return (
    <div
      className={cn(
        "relative aspect-square w-full",
        className
      )}
    >
      {isSupported ? (
        <>
          <canvas
            className={cn(
              "size-full opacity-0 transition-opacity duration-500 contain-[layout_paint_size]"
            )}
            ref={canvasRef}
            aria-label="Interactive global dispatch coverage map"
            onPointerDown={(e) => {
              pointerInteracting.current = e.clientX
              updatePointerInteraction(e.clientX)
            }}
            onPointerUp={() => updatePointerInteraction(null)}
            onPointerOut={() => updatePointerInteraction(null)}
            onMouseMove={(e) => updateMovement(e.clientX)}
            onTouchMove={(e) =>
              e.touches[0] && updateMovement(e.touches[0].clientX)
            }
          />
          {labelClusters.length > 0 ? (
            <div className="pointer-events-none absolute inset-0" aria-hidden>
              {labelClusters.map((cluster) => (
                <span
                  key={cluster.markers.map((marker) => marker.label).join("-")}
                  className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full border border-blue-100 bg-white/92 px-2 py-1 text-[10px] font-black text-slate-700 shadow-lg shadow-blue-900/10 backdrop-blur"
                  style={{ left: `${cluster.x}%`, top: `${cluster.y}%` }}
                >
                  {cluster.markers.map((marker) => (
                    <span key={marker.label} className="inline-flex items-center gap-0.5">
                      <span className="text-sm leading-none">{marker.flag}</span>
                      <span>{marker.label}</span>
                    </span>
                  ))}
                </span>
              ))}
            </div>
          ) : null}
        </>
      ) : (
        <div className="flex size-full items-center justify-center rounded-full border border-ocean/10 bg-white/70 p-10 text-center shadow-premium">
          <div>
            <p className="text-sm font-black uppercase tracking-widest text-ocean">Global coverage</p>
            <p className="mt-3 text-sm font-medium leading-6 text-slate-500">Canvas rendering is not available in this browser, but UK intake, language readiness, and dispatch routing remain supported.</p>
          </div>
        </div>
      )}
    </div>
  )
}
