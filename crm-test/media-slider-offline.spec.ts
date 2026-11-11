import { afterEach, expect, test, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { defineComponent, h, type RenderFunction } from 'vue';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';

const fixture = vi.hoisted(() => ({
  enabled: false,
  load: vi.fn(async (path: string): Promise<string> => path)
}));

vi.mock('@/utils/development-services', () => ({
  get IS_FILE_SERVICE_ENABLED(): boolean {
    return fixture.enabled;
  }
}));
vi.mock('@/extensions/file/use-file', () => ({
  default: () => ({ getLoadFile: fixture.load })
}));

const Slider = defineComponent({
  /** Эмулирует только переключение слайда; проверяется внешний сценарий загрузки. */
  setup(_props, { expose }): RenderFunction {
    expose({ setSlide: (): void => {} });

    return (): ReturnType<typeof h> => h('div', { class: 'loaded-slider' });
  }
});

afterEach((): void => {
  fixture.enabled = false;
  fixture.load.mockClear();
});

test('disabled storage shows its actual state without requesting remote files', async (): Promise<void> => {
  const wrapper = mount(MediaSlider, {
    props: { data: [{ id: 1, name: 'drawing.png', path: 'drawing.png' }] },
    global: { stubs: { YSlider: Slider } }
  });
  await flushPromises();
  expect(wrapper.get('[role="status"]').text()).toContain(
    'хранилище отключено'
  );
  expect(fixture.load).not.toHaveBeenCalled();
  expect(wrapper.find('.loaded-slider').exists()).toBe(false);
  wrapper.unmount();
});

test('local previews remain available when storage is disabled', async (): Promise<void> => {
  const wrapper = mount(MediaSlider, {
    props: {
      data: [{ id: 1, name: 'drawing.png', path: 'blob:local-drawing' }]
    },
    global: { stubs: { YSlider: Slider } }
  });
  await flushPromises();
  expect(fixture.load).toHaveBeenCalledWith('blob:local-drawing', 'img');
  expect(wrapper.find('[role="status"]').exists()).toBe(false);
  expect(wrapper.find('.loaded-slider').exists()).toBe(true);
  wrapper.unmount();
});

test('enabled storage preserves normal remote preview loading', async (): Promise<void> => {
  fixture.enabled = true;
  const wrapper = mount(MediaSlider, {
    props: { data: [{ id: 1, name: 'drawing.png', path: 'drawing.png' }] },
    global: { stubs: { YSlider: Slider } }
  });
  await flushPromises();
  expect(fixture.load).toHaveBeenCalledWith('drawing.png', 'img');
  expect(wrapper.find('[role="status"]').exists()).toBe(false);
  expect(wrapper.find('.loaded-slider').exists()).toBe(true);
  wrapper.unmount();
});
