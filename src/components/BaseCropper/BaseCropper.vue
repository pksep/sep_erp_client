<template>
  <div ref="container" class="base-cropper" :data-testId="`BaseCropper-${id}`">
    <canvas
      ref="canvas"
      class="base-cropper__canvas"
      :data-testId="`BaseCropper-${id}-canvas`"
      @mousedown="startMove"
      @wheel.prevent="scaleImage"
    ></canvas>
  </div>
</template>

<script setup lang="ts">
import {
  IBaseCropperEmit,
  IBaseCropperProps
} from '@/components/BaseCropper/interface';
import { nextTick, onMounted, ref, useId, useTemplateRef, watch } from 'vue';

defineOptions({
  name: 'BaseCropper'
});

const props = withDefaults(defineProps<IBaseCropperProps>(), {
  max: 3,
  min: 1,
  step: 0.5
});

const emit = defineEmits<IBaseCropperEmit>();

const canvas = useTemplateRef<HTMLCanvasElement>('canvas');
const container = useTemplateRef<HTMLElement>('container');
const ctx = ref<CanvasRenderingContext2D | null>(null);
const image = ref<HTMLImageElement | null>(null);

const id = useId();

const scale = ref<number>(1);
const position = ref({ x: 0, y: 0 });
const isDragging = ref<boolean>(false);
const startX = ref<number>(0);
const startY = ref<number>(0);
const minScale = props.min;
const maxScale = props.max;
const stepScale = props.step;

watch(
  () => props.image,
  () => {
    if (props.image) {
      loadImage(props.image);
    }
  }
);

const init = (): void => {
  ctx.value = canvas.value.getContext('2d');

  // Устанавливакм начальный размер
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
};

const resizeCanvas = (): void => {
  if (container.value) {
    const { width, height } = container.value.getBoundingClientRect();
    canvas.value.width = width;
    canvas.value.height = height;
    if (image.value) drawImage();
  }
};

const drawImage = (): void => {
  if (image.value) {
    const ctxEl = ctx.value;
    const canvasEl = canvas.value;

    ctxEl.clearRect(0, 0, canvasEl.width, canvasEl.height);

    ctxEl.drawImage(
      image.value,
      position.value.x,
      position.value.y,
      image.value.width * scale.value,
      image.value.height * scale.value
    );
  }
};

const loadImage = (file: File): void => {
  const reader = new FileReader();
  reader.onload = async e => {
    if (typeof e.target.result === 'string') {
      image.value = new Image();
      image.value.src = e.target.result;
      image.value.onload = async () => {
        await nextTick();

        // Размеры контейнера
        const containerWidth = canvas.value.width;
        const containerHeight = canvas.value.height;

        // Соотношение сторон изображения
        const imageAspect = image.value.width / image.value.height;
        const containerAspect = containerWidth / containerHeight;

        // Уменьшаем изображение с сохранением пропорций
        if (imageAspect > containerAspect) {
          // Изображение шире, чем контейнер
          image.value.width = containerWidth;
          image.value.height = containerWidth / imageAspect;
        } else {
          // Изображение выше, чем контейнер
          image.value.height = containerHeight;
          image.value.width = containerHeight * imageAspect;
        }

        resizeCanvas(); // Пересчёт размеров canvas перед отрисовкой

        position.value.x = (canvas.value.width - image.value.width) / 2;
        position.value.y = (canvas.value.height - image.value.height) / 2;
        drawImage();
      };
    }
  };

  reader.readAsDataURL(file);
};

const startMove = (event: MouseEvent): void => {
  isDragging.value = true;
  startX.value = event.clientX - position.value.x;
  startY.value = event.clientY - position.value.y;

  window.addEventListener('mousemove', moveImage);
  window.addEventListener('mouseup', stopMove);
};

const moveImage = (event: DragEvent): void => {
  if (!isDragging.value && !canvas.value) return;

  // Рассчитываем новую позицию
  let newX = event.clientX - startX.value;
  let newY = event.clientY - startY.value;

  // Проверяем, если изображение меньше контейнера по оси X, и даем возможность двигать внутри
  const maxX = canvas.value.width - image.value.width * scale.value;
  if (image.value.width * scale.value < canvas.value.width) {
    newX = Math.min(
      Math.max(newX, 0),
      canvas.value.width - image.value.width * scale.value
    );
  } else {
    // Если изображение больше контейнера, ограничиваем движение
    if (newX > 0) {
      newX = 0; // левая сторона изображения не должна выходить за контейнер
    }
    if (newX < maxX) {
      newX = maxX; // правая сторона изображения не должна выходить за контейнер
    }
  }

  // Проверяем, если изображение меньше контейнера по оси Y, и даем возможность двигать внутри
  const maxY = canvas.value.height - image.value.height * scale.value;
  if (image.value.height * scale.value < canvas.value.height) {
    newY = Math.min(
      Math.max(newY, 0),
      canvas.value.height - image.value.height * scale.value
    );
  } else {
    // Если изображение больше контейнера, ограничиваем движение
    if (newY > 0) {
      newY = 0; // верхняя сторона изображения не должна выходить за контейнер
    }
    if (newY < maxY) {
      newY = maxY; // нижняя сторона изображения не должна выходить за контейнер
    }
  }

  // Устанавливаем новые значения для позиции
  position.value.x = newX;
  position.value.y = newY;
  drawImage();
};

const stopMove = (): void => {
  isDragging.value = false;
  window.removeEventListener('mousemove', moveImage);
  window.removeEventListener('mouseup', stopMove);
};

const getCorrectScale = (newScale: number): number =>
  Math.max(minScale, Math.min(newScale, maxScale));

const setScalePostion = (deltaScale: number): void => {
  const centerX = canvas.value.width / 2;
  const centerY = canvas.value.height / 2;

  position.value.x = centerX - (centerX - position.value.x) * deltaScale;
  position.value.y = centerY - (centerY - position.value.y) * deltaScale;
};

// событие мыши
const scaleImage = (event: WheelEvent): void => {
  const oldScale = scale.value;
  const newScale = scale.value + event.deltaY * -0.001;

  // завершаем функцию, если уперлись в граинцу масштабирования
  if (oldScale === getCorrectScale(newScale)) return;

  scale.value = getCorrectScale(newScale);

  const deltaScale = newScale / oldScale;

  setScalePostion(deltaScale);

  emit('unmount-scale', scale.value);
  drawImage();
};

const scalePlus = (): void => {
  const newScale = scale.value + stepScale;
  scale.value = getCorrectScale(newScale);
  drawImage();
};

const scaleMinus = (): void => {
  const newScale = scale.value - stepScale;
  scale.value = getCorrectScale(newScale);
  drawImage();
};

const setScale = (value: number): void => {
  const oldScale = scale.value;
  const newScale = value;

  const deltaScale = newScale / oldScale;

  scale.value = getCorrectScale(value);

  setScalePostion(deltaScale);
  drawImage();
};

const cropImage = (): File | null => {
  if (container.value) {
    const { width, height } = container.value.getBoundingClientRect();
    const croppedCanvas = document.createElement('canvas');
    croppedCanvas.width = width;
    croppedCanvas.height = height;
    const croppedCtx = croppedCanvas.getContext('2d');

    croppedCtx.drawImage(
      image.value,
      position.value.x,
      position.value.y,
      image.value.width * scale.value,
      image.value.height * scale.value
    );

    const url = croppedCanvas.toDataURL('image/png');
    const byteString = atob(url.split(',')[1]);
    const arrayBuffer = new ArrayBuffer(byteString.length);
    const uint8Array = new Uint8Array(arrayBuffer);

    for (let i = 0; i < byteString.length; i++) {
      uint8Array[i] = byteString.charCodeAt(i);
    }

    const blob = new Blob([uint8Array], { type: 'image/png' });

    const file = new File([blob], props.image.name, { type: 'image/png' });
    return file;
  }

  return null;
};

defineExpose({
  cropImage,
  scalePlus,
  scaleMinus,
  setScale
});

onMounted(() => {
  init();

  if (props.image) {
    loadImage(props.image);
  }
});
</script>

<style scoped>
.base-cropper {
  display: flex;

  background-color: #fafafa;

  background-image: linear-gradient(
      45deg,
      #ebebeb 25%,
      transparent 25%,
      transparent 74%,
      #ebebeb 75%,
      #ebebeb
    ),
    linear-gradient(
      45deg,
      #ebebeb 25%,
      transparent 25%,
      transparent 74%,
      #ebebeb 75%,
      #ebebeb
    );
  background-size: 32px 32px;
  background-position:
    0 0,
    16px 16px;
}

.base-cropper__canvas {
  cursor: move;
}
</style>
