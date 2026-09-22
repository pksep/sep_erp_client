type PrintSnapshotConfiguration = {
  printable: string | HTMLElement;
  documentTitle: string;
  fontSize: string;
  ignoreElements: string[];
  maxWidth: number;
  style: string;
  targetStyles: string[];
};

const escapeHtml = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

/** Повторяет сбор вычисленных стилей, который использовался прежней печатью print-js. */
const collectStyles = (
  element: Element,
  configuration: PrintSnapshotConfiguration
): string => {
  const computed = window.getComputedStyle(element);
  let result = '';

  for (const property of computed) {
    if (!configuration.targetStyles.includes('*')) continue;
    const value = computed.getPropertyValue(property);
    if (value) result += `${property}:${value};`;
  }

  return (
    result +
    `max-width:${configuration.maxWidth}px !important;` +
    `font-size:${configuration.fontSize} !important;`
  );
};

/** Клонирует DOM в том же порядке и с теми же исключениями, что и прежняя печать. */
const clonePrintableNode = (
  node: Node,
  configuration: PrintSnapshotConfiguration
): Node => {
  const clone = node.cloneNode(false);

  for (const child of node.childNodes) {
    if (
      child instanceof Element &&
      configuration.ignoreElements.includes(child.id)
    )
      continue;

    clone.appendChild(clonePrintableNode(child, configuration));
  }

  if (node instanceof Element && clone instanceof Element)
    clone.setAttribute('style', collectStyles(node, configuration));

  if (node instanceof HTMLSelectElement && clone instanceof HTMLSelectElement)
    clone.value = node.value;

  return clone;
};

/** Создаёт самостоятельный HTML-документ из прежнего печатного блока страницы. */
export const createPrintSnapshot = (
  configuration: PrintSnapshotConfiguration
): string => {
  const source =
    typeof configuration.printable === 'string'
      ? document.getElementById(configuration.printable)
      : configuration.printable;

  if (!source) throw new Error('Не найден блок для печати.');

  const clone = clonePrintableNode(source, configuration);

  if (!(clone instanceof HTMLElement))
    throw new Error('Не удалось подготовить блок для печати.');

  return (
    '<!doctype html><html><head><meta charset="utf-8">' +
    `<title>${escapeHtml(configuration.documentTitle)}</title>` +
    `<style>${configuration.style}</style></head>` +
    `<body>${clone.outerHTML}</body></html>`
  );
};

/** Сжимает большой снимок перед отправкой, не меняя его содержимое. */
export const compressPrintSnapshot = async (html: string): Promise<Blob> => {
  const compressed = new Blob([html], { type: 'text/html;charset=utf-8' })
    .stream()
    .pipeThrough(new CompressionStream('gzip'));
  const buffer = await new Response(compressed).arrayBuffer();

  return new Blob([buffer], { type: 'application/gzip' });
};
