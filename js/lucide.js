/**
 * Official Lucide Icons Subset (https://lucide.dev/)
 * Lightweight local bundle providing lucide.createIcons() for offline & zero-CDN rendering.
 */

(function (global) {
  const ICONS = {
    'pizza': [
      ['path', { d: 'm12 14-1 1' }],
      ['path', { d: 'm13.75 18.25-1.25 1.42' }],
      ['path', { d: 'M17.775 5.654a15.68 15.68 0 0 0-12.121 12.12' }],
      ['path', { d: 'M18.8 9.3a1 1 0 0 0 2.1 7.7' }],
      ['path', { d: 'M21.964 20.732a1 1 0 0 1-1.232 1.232l-18-5a1 1 0 0 1-.695-1.232A19.68 19.68 0 0 1 15.732 2.037a1 1 0 0 1 1.232.695z' }]
    ],
    'flask-conical': [
      ['path', { d: 'M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2' }],
      ['path', { d: 'M6.453 15h11.094' }],
      ['path', { d: 'M8.5 2h7' }]
    ],
    'accessibility': [
      ['path', { d: 'M13.76 17.5a5 5 0 00-6.88-6' }],
      ['path', { d: 'M18 19v-5.78a1 1 0 00-1.196-.98L13 13' }],
      ['path', { d: 'M4.24 14.5a5 5 0 006.88 6' }],
      ['path', { d: 'm5 8 2.527-2.527a1 1 0 011.091-.215l4.802 2a.5.5 0 01.215.753L11.14 11.5' }],
      ['circle', { cx: '16', cy: '4', r: '1', fill: 'currentColor' }]
    ],
    'rotate-ccw': [
      ['path', { d: 'M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8' }],
      ['path', { d: 'M3 3v5h5' }]
    ],
    'mic': [
      ['path', { d: 'M12 19v3' }],
      ['path', { d: 'M19 10v2a7 7 0 0 1-14 0v-2' }],
      ['rect', { x: '9', y: '2', width: '6', height: '13', rx: '3' }]
    ],
    'send-horizontal': [
      ['path', { d: 'M3.714 3.048a.498.498 0 0 0-.683.627l2.843 7.627a2 2 0 0 1 0 1.396l-2.842 7.627a.498.498 0 0 0 .682.627l18-8.5a.5.5 0 0 0 0-.904z' }],
      ['path', { d: 'M6 12h16' }]
    ],
    'x': [
      ['path', { d: 'M18 6 6 18' }],
      ['path', { d: 'm6 6 12 12' }]
    ],
    'volume-2': [
      ['path', { d: 'M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z' }],
      ['path', { d: 'M16 9a5 5 0 0 1 0 6' }],
      ['path', { d: 'M19.364 18.364a9 9 0 0 0 0-12.728' }]
    ],
    'truck': [
      ['path', { d: 'M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2' }],
      ['path', { d: 'M15 18H9' }],
      ['path', { d: 'M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14' }],
      ['circle', { cx: '17', cy: '18', r: '2' }],
      ['circle', { cx: '7', cy: '18', r: '2' }]
    ],
    'store': [
      ['path', { d: 'M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5' }],
      ['path', { d: 'M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244' }],
      ['path', { d: 'M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05' }]
    ],
    'map-pin': [
      ['path', { d: 'M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0' }],
      ['circle', { cx: '12', cy: '10', r: '3' }]
    ],
    'credit-card': [
      ['rect', { width: '20', height: '14', x: '2', y: '5', rx: '2' }],
      ['line', { x1: '2', x2: '22', y1: '10', y2: '10' }],
      ['path', { d: 'M6 14h2' }]
    ],
    'smartphone': [
      ['rect', { x: '6', y: '2', width: '12', height: '20', rx: '2', ry: '2' }],
      ['path', { d: 'M12 18h.01' }]
    ],
    'banknote': [
      ['rect', { width: '20', height: '12', x: '2', y: '6', rx: '2' }],
      ['circle', { cx: '12', cy: '12', r: '2' }],
      ['path', { d: 'M6 12h.01M18 12h.01' }]
    ],
    'check': [
      ['path', { d: 'M20 6 9 17l-5-5' }]
    ],
    'pencil': [
      ['path', { d: 'M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z' }],
      ['path', { d: 'm15 5 4 4' }]
    ],
    'play': [
      ['path', { d: 'M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z' }]
    ],
    'check-circle-2': [
      ['circle', { cx: '12', cy: '12', r: '10' }],
      ['path', { d: 'm16 9-5.5 5.5L8 12' }]
    ]
  };

  function renderIconSvg(name, existingClass) {
    const nodes = ICONS[name];
    if (!nodes) return null;

    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('xmlns', svgNS);
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', `lucide lucide-${name}${existingClass ? ' ' + existingClass : ''}`);

    for (const [tag, attrs] of nodes) {
      const child = document.createElementNS(svgNS, tag);
      for (const [k, v] of Object.entries(attrs)) {
        child.setAttribute(k, v);
      }
      svg.appendChild(child);
    }
    return svg;
  }

  function createIcons() {
    const placeholders = document.querySelectorAll('[data-lucide]');
    placeholders.forEach((el) => {
      const name = el.getAttribute('data-lucide');
      const cls = el.getAttribute('class') || '';
      const svg = renderIconSvg(name, cls);
      if (svg && el.parentNode) {
        el.parentNode.replaceChild(svg, el);
      }
    });
  }

  global.lucide = { createIcons, icons: ICONS };
})(window);
