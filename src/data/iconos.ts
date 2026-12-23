export const icons = {
  mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
  marcador: 'M6 4h12v16.5l-6-4.5-6 4.5Z',
  calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4',
  risk: 'M12 3 3.5 6v5c0 5 4 9 8.5 10 4.5-1 8.5-5 8.5-10V6L12 3ZM12 8.5v4m0 3h.01',
  sector: 'M4 8h16v11H4ZM9 8V5h6v3M4 13h16',
  sliders:
    'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
  pendiente:
    'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18ZM9.4 9.6a2.7 2.7 0 1 1 3.9 2.4c-.9.4-1.3 1-1.3 1.8M12 16.8h.01',
  ibex: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  publica: 'M3.5 9.5 12 4l8.5 5.5ZM3.5 20h17M6 9.5V17m4-7.5V17m4-7.5V17m4-7.5V17',
  factura: 'M18.5 6.5a7.5 7.5 0 1 0 0 11M3.5 10.3h10m-10 3.4h10',
  participada: 'M20.5 15A9 9 0 1 1 9 3.5M12.5 3a8.5 8.5 0 0 1 8.5 8.5h-8.5Z',
  prueba: 'M9 3h6M10 3v6.2L4.6 18.4A2 2 0 0 0 6.3 21.5h11.4a2 2 0 0 0 1.7-3.1L14 9.2V3M7.6 15h8.8',
  dudosa: 'M12 2.5 21.5 12 12 21.5 2.5 12ZM9.8 10a2.3 2.3 0 1 1 3.4 2c-.8.4-1.2.9-1.2 1.8M12 16.6h.01',
} as const

export type SvgIconName = keyof typeof icons
export type CssIconName = 'arrow' | 'back' | 'down' | 'up' | 'chart' | 'chevron' | 'close'
export type IconName = SvgIconName | CssIconName

/** Iconos geométricos dibujados en CSS puro (sin nodos SVG). */
export const iconosCss = new Set<string>(['arrow', 'back', 'down', 'up', 'chart', 'chevron', 'close'])

/** Iconos repetidos en las listas que se definen una sola vez en un sprite SVG. */
export const iconosLista: SvgIconName[] = ['pendiente', 'ibex', 'publica', 'factura', 'participada', 'prueba', 'dudosa']

/**
 * Marca: un ojo de líneas paralelas, con los párpados y la pupila en rojo y el iris en amarillo. El
 * párpado de abajo es el de arriba girado 180° y un trazo del iris se sale de su órbita. Los párpados
 * van los últimos, para tapar el iris, y en curvas C, para que global.css pueda cerrarlos.
 */
export const trazosMarca: readonly { clase: 'iris' | 'pupila' | 'parpados'; d: string }[] = [
  {
    clase: 'iris',
    d: 'M47.9 39.3A12 12 0 1 1 34.3 26.1M21.8 49.9A18.5 18.5 0 0 1 21.8 26.1M54.5 38.6A18.5 18.5 0 0 1 50.2 49.9M40.5 22.8A15.6 15.6 0 0 1 53.9 32.6',
  },
  { clase: 'pupila', d: 'M36 38h.01M32.7 38a3.3 3.3 0 1 0 6.6 0a3.3 3.3 0 1 0-6.6 0' },
  {
    clase: 'parpados',
    d: 'M2.8 38C13 16.6 40.5 10.2 59 25.1M11.5 18.1C24 9.5 40.2 8.1 54 14.4M69.2 38C59 59.4 31.5 65.8 13 50.9M60.5 57.9C48 66.5 31.8 67.9 18 61.6',
  },
]
