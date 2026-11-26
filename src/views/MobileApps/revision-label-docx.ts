import { AlignmentType, Document, ImageRun, Packer, Paragraph } from 'docx';
import loadFile from '@/utils/file/load-file';

/** Переводит изображение из предпросмотра в PNG для совместимости с Word. */
function toPng(image: HTMLImageElement, width: number, height: number): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');

  if (!context) throw new Error('Не удалось подготовить изображение');

  // Формат фото в базе может отличаться от форматов, поддерживаемых Word.
  context.drawImage(image, 0, 0, width, height);

  return canvas.toDataURL('image/png');
}

/** Собирает и скачивает этикетку с исходным QR-кодом и главным фото. */
export async function downloadRevisionLabel(
  materialName: string,
  qr: SVGSVGElement,
  photo: HTMLImageElement | null
): Promise<void> {
  // Используем тот же QR-код, который видит пользователь перед печатью.
  const qrImage = new Image();
  const svg = new XMLSerializer().serializeToString(qr);
  qrImage.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await qrImage.decode();

  const alignment = AlignmentType.CENTER;
  const paragraphs = [
    new Paragraph({
      alignment,
      children: [
        new ImageRun({
          type: 'png',
          data: toPng(qrImage, 448, 448),
          transformation: { width: 224, height: 224 }
        })
      ]
    }),
    new Paragraph({ alignment, text: materialName })
  ];

  if (photo) {
    // Сохраняем пропорции фото и ограничиваем его размер на этикетке.
    const scale = Math.min(
      1,
      360 / photo.naturalWidth,
      240 / photo.naturalHeight
    );
    const width = Math.max(1, Math.round(photo.naturalWidth * scale));
    const height = Math.max(1, Math.round(photo.naturalHeight * scale));
    paragraphs.push(
      new Paragraph({
        alignment,
        spacing: { before: 120 },
        children: [
          new ImageRun({
            type: 'png',
            data: toPng(photo, width * 2, height * 2),
            transformation: { width, height }
          })
        ]
      })
    );
  }

  const label = new Document({ sections: [{ children: paragraphs }] });
  const name = materialName
    .replace(/[<>:"/\\|?*]/g, ' ')
    .trim()
    .slice(0, 100);
  loadFile(await Packer.toBlob(label), `QR-код ${name}.docx`);
}
