'use client'

import { useEffect, useRef, useState } from 'react'
import { CandlestickSeries, ColorType, CrosshairMode, HistogramSeries, LineSeries, LineStyle, createChart, type IChartApi, type ISeriesApi, type IPriceLine, type SeriesType, type UTCTimestamp } from 'lightweight-charts'
import type { Candle } from '@/lib/engine/scenarios'
import { ema, macd, rsi } from '@/lib/engine/indicators'

export type ChartOptions = { type: 'candles' | 'line'; emas: number[]; showRsi: boolean; showMacd: boolean }
export type Level = { price: number; label: string; color: 'gain' | 'loss' | 'gold' | 'primary' }

// lightweight-charts only parses hex/rgb(a), so any theme color (oklch, color-mix, ...) is rasterised to rgba.
function cssColor(name: string, alpha = 1) {
  if (typeof window === 'undefined') return `rgba(136, 136, 136, ${alpha})`
  const probe = document.createElement('span')
  probe.style.color = `var(--${name})`
  document.body.appendChild(probe)
  const computed = getComputedStyle(probe).color
  probe.remove()
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!ctx) return `rgba(136, 136, 136, ${alpha})`
  ctx.canvas.width = ctx.canvas.height = 1
  ctx.fillStyle = computed
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data
  return `rgba(${r}, ${g}, ${b}, ${((a / 255) * alpha).toFixed(3)})`
}

const EMA_COLORS: Record<number, string> = { 9: '#F5B942', 20: '#47D9AB', 50: '#60A5FA', 200: '#F77988' }

/**
 * Renders only the candles it receives. The caller passes history up to the current tick,
 * so future candles can never appear on screen or feed an indicator.
 */
export function LabChart({ data, options, levels, height = 380 }: { data: Candle[]; options: ChartOptions; levels: Level[]; height?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const chart = useRef<IChartApi | null>(null)
  const series = useRef<{ main: ISeriesApi<SeriesType>; volume: ISeriesApi<'Histogram'>; emas: Map<number, ISeriesApi<'Line'>>; rsi?: ISeriesApi<'Line'>; macd?: ISeriesApi<'Line'>; signal?: ISeriesApi<'Line'>; hist?: ISeriesApi<'Histogram'> } | null>(null)
  const lines = useRef<IPriceLine[]>([])
  const [ohlc, setOhlc] = useState<Candle | null>(null)
  const latest = data[data.length - 1]
  const structure = `${options.type}|${options.emas.join(',')}|${options.showRsi}|${options.showMacd}`

  useEffect(() => {
    if (!ref.current) return
    const text = cssColor('muted-foreground')
    const grid = cssColor('border')
    const gain = cssColor('gain')
    const loss = cssColor('loss')
    const c = createChart(ref.current, {
      autoSize: true,
      layout: { background: { type: ColorType.Solid, color: 'transparent' }, textColor: text, fontFamily: 'inherit', panes: { separatorColor: grid } },
      grid: { vertLines: { color: grid }, horzLines: { color: grid } },
      crosshair: { mode: CrosshairMode.Normal },
      rightPriceScale: { borderColor: grid },
      timeScale: { borderColor: grid, timeVisible: true, rightOffset: 4 },
      handleScroll: true,
      handleScale: true,
    })
    const main = options.type === 'candles' ? c.addSeries(CandlestickSeries, { upColor: gain, downColor: loss, borderVisible: false, wickUpColor: gain, wickDownColor: loss }) : c.addSeries(LineSeries, { color: gain, lineWidth: 2 })
    const volume = c.addSeries(HistogramSeries, { priceFormat: { type: 'volume' }, priceScaleId: 'vol', lastValueVisible: false, priceLineVisible: false })
    c.priceScale('vol').applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } })
    const emas = new Map<number, ISeriesApi<'Line'>>()
    for (const p of options.emas) emas.set(p, c.addSeries(LineSeries, { color: EMA_COLORS[p], lineWidth: 1, lastValueVisible: false, priceLineVisible: false, crosshairMarkerVisible: false, title: `EMA ${p}` }))
    let pane = 1
    const s: NonNullable<typeof series.current> = { main, volume, emas }
    if (options.showRsi) {
      s.rsi = c.addSeries(LineSeries, { color: '#F5B942', lineWidth: 1, priceLineVisible: false, title: 'RSI 14' }, pane)
      s.rsi.createPriceLine({ price: 70, color: loss, lineStyle: LineStyle.Dashed, lineWidth: 1, axisLabelVisible: false, title: '' })
      s.rsi.createPriceLine({ price: 30, color: gain, lineStyle: LineStyle.Dashed, lineWidth: 1, axisLabelVisible: false, title: '' })
      pane++
    }
    if (options.showMacd) {
      s.hist = c.addSeries(HistogramSeries, { priceLineVisible: false, lastValueVisible: false }, pane)
      s.macd = c.addSeries(LineSeries, { color: '#60A5FA', lineWidth: 1, priceLineVisible: false, title: 'MACD' }, pane)
      s.signal = c.addSeries(LineSeries, { color: '#F5B942', lineWidth: 1, priceLineVisible: false, title: 'Signal' }, pane)
    }
    const panes = c.panes()
    for (let i = 1; i < panes.length; i++) panes[i].setHeight(90)
    c.subscribeCrosshairMove((p) => {
      const d = p.seriesData.get(main) as { open?: number; high?: number; low?: number; close?: number; value?: number } | undefined
      if (!d || p.time === undefined) return setOhlc(null)
      const close = d.close ?? d.value ?? 0
      setOhlc({ time: Number(p.time), open: d.open ?? close, high: d.high ?? close, low: d.low ?? close, close, volume: 0 })
    })
    chart.current = c
    series.current = s
    lines.current = []
    return () => {
      c.remove()
      chart.current = null
      series.current = null
    }
  }, [structure]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const s = series.current
    if (!s || data.length === 0) return
    const gainVol = cssColor('gain', 0.35)
    const lossVol = cssColor('loss', 0.35)
    const t = (x: Candle) => x.time as UTCTimestamp
    if (options.type === 'candles') s.main.setData(data.map((x) => ({ time: t(x), open: x.open, high: x.high, low: x.low, close: x.close })))
    else s.main.setData(data.map((x) => ({ time: t(x), value: x.close })))
    s.volume.setData(data.map((x) => ({ time: t(x), value: x.volume, color: x.close >= x.open ? gainVol : lossVol })))
    const closes = data.map((x) => x.close)
    const toLine = (vals: (number | null)[]) => vals.flatMap((v, i) => (v === null ? [] : [{ time: t(data[i]), value: v }]))
    for (const [p, ser] of s.emas) ser.setData(toLine(ema(closes, p)))
    if (s.rsi) s.rsi.setData(toLine(rsi(closes)))
    if (s.macd && s.signal && s.hist) {
      const gain = cssColor('gain')
      const loss = cssColor('loss')
      const m = macd(closes)
      s.macd.setData(toLine(m.line))
      s.signal.setData(toLine(m.signal))
      s.hist.setData(m.hist.flatMap((v, i) => (v === null ? [] : [{ time: t(data[i]), value: v, color: v >= 0 ? gain : loss }])))
    }
  }, [data, structure, options.type])

  useEffect(() => {
    const s = series.current
    if (!s) return
    for (const l of lines.current) s.main.removePriceLine(l)
    lines.current = levels.map((l) => s.main.createPriceLine({ price: l.price, color: cssColor(l.color), lineWidth: 1, lineStyle: LineStyle.Dashed, axisLabelVisible: true, title: l.label }))
  }, [levels, structure])

  const shown = ohlc ?? latest
  return (
    <div className="flex flex-col gap-2">
      {shown && (
        <p className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-muted-foreground" aria-live="off">
          <span>O {shown.open.toFixed(2)}</span>
          <span>H {shown.high.toFixed(2)}</span>
          <span>L {shown.low.toFixed(2)}</span>
          <span className={shown.close >= shown.open ? 'text-gain' : 'text-loss'}>C {shown.close.toFixed(2)}</span>
          {!ohlc && <span>Vol {Math.round(latest.volume).toLocaleString('fr-HT')} (fiktif)</span>}
        </p>
      )}
      <div ref={ref} style={{ height: height + (options.showRsi ? 90 : 0) + (options.showMacd ? 90 : 0) }} className="w-full" role="img" aria-label={`Grafik ${options.type === 'candles' ? 'chandèl' : 'liy'} fiktif, dènye pri ${latest?.close.toFixed(2)}`} />
    </div>
  )
}
