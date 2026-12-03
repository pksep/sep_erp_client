import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { reactive } from 'vue';
import TableImage from '@/UI/TableImage.vue';
import TableImagePreview from '@/UI/Files/TableImagePreview.vue';
import { fetchDocumentThumbnailPaths } from '@/api/documents';
import { getImageSource } from '@/utils/image-source';

vi.mock('@/api/documents', () => ({ fetchDocumentThumbnailPaths: vi.fn() }));
vi.mock('@/utils/path', () => ({
  default: 'http://127.0.0.1:54381/',
  PATH_TO_FILE_CDN: 'http://127.0.0.1:54381/api/s3/erp/',
  PATH_TO_FILE_STORAGE: 'http://127.0.0.1:54381/files/'
}));
vi.mock('@/stores/auth', () => ({ useAuthStore: () => auth }));

const auth = reactive({ getAuth: { id: 17 }, _sessionRevision: 0 });
const thumbnail = 'thumbnails/webp-480-v1/one.webp';

enableAutoUnmount(afterEach);

beforeEach((): void => {
  Object.defineProperty(URL, 'revokeObjectURL', {
    configurable: true,
    value: vi.fn()
  });
  auth._sessionRevision++;
  vi.mocked(fetchDocumentThumbnailPaths).mockReset();
  vi.mocked(fetchDocumentThumbnailPaths).mockResolvedValue({
    'one.png': thumbnail
  });
});

describe('table image thumbnail display', () => {
  it('uses a thumbnail without first loading the original and keeps the image class', async (): Promise<void> => {
    const wrapper = mount(TableImage, {
      props: { avaPath: 'one.png', avaAlt: 'Деталь' }
    });

    expect(wrapper.get('img').attributes('src')).not.toBe(
      getImageSource('one.png')
    );
    await flushPromises();

    expect(fetchDocumentThumbnailPaths).toHaveBeenCalledTimes(1);
    expect(fetchDocumentThumbnailPaths).toHaveBeenCalledWith(['one.png']);
    expect(wrapper.get('img').attributes('src')).toBe(
      getImageSource(thumbnail)
    );
    expect(wrapper.get('img').classes()).toContain('table__image');
    expect(wrapper.get('img').attributes('alt')).toBe('Деталь');
    expect(wrapper.attributes('data-testid')).toBe('TableImage');
  });

  it('falls back to the original on a thumbnail download error without a retry loop', async (): Promise<void> => {
    const wrapper = mount(TableImage, {
      props: { avaPath: 'one.png', avaAlt: 'Деталь' }
    });
    await flushPromises();
    await wrapper.get('img').trigger('error');
    await flushPromises();

    expect(wrapper.get('img').attributes('src')).toBe(
      getImageSource('one.png')
    );
    await wrapper.get('img').trigger('error');
    await flushPromises();

    expect(wrapper.get('img').attributes('src')).toContain('not_fount_img');
    expect(fetchDocumentThumbnailPaths).toHaveBeenCalledTimes(1);
  });

  it.each(['missing', 'request failure'])(
    'uses the original when metadata is unavailable: %s',
    async (scenario): Promise<void> => {
      if (scenario === 'missing')
        vi.mocked(fetchDocumentThumbnailPaths).mockResolvedValue({});
      else
        vi.mocked(fetchDocumentThumbnailPaths).mockRejectedValue(
          new Error('offline')
        );

      const wrapper = mount(TableImage, {
        props: { avaPath: 'one.png', avaAlt: 'Деталь' }
      });
      await flushPromises();

      expect(wrapper.get('img').attributes('src')).toBe(
        getImageSource('one.png')
      );
    }
  );

  it.each([null, thumbnail])(
    'uses known thumbnail metadata without a second request: %s',
    async (thumbnailPath): Promise<void> => {
      const wrapper = mount(TableImage, {
        props: { avaPath: 'one.png', avaAlt: 'Деталь', thumbnailPath }
      });
      await flushPromises();

      expect(wrapper.get('img').attributes('src')).toBe(
        getImageSource(thumbnailPath || 'one.png')
      );
      expect(fetchDocumentThumbnailPaths).not.toHaveBeenCalled();
    }
  );

  it.each([
    'blob:local',
    'data:image/png;base64,AA==',
    'https://external.test/one.png',
    thumbnail,
    null
  ])(
    'keeps local, external, ready and empty sources without a metadata request: %s',
    async (avaPath): Promise<void> => {
      const wrapper = mount(TableImage, {
        props: { avaPath, avaAlt: 'Деталь' }
      });
      await flushPromises();

      expect(fetchDocumentThumbnailPaths).not.toHaveBeenCalled();
      if (avaPath)
        expect(wrapper.get('img').attributes('src')).toBe(
          getImageSource(avaPath)
        );
    }
  );

  it('supports protected images from a different bucket', async (): Promise<void> => {
    const path = '/api/s3/another/one.png';
    vi.mocked(fetchDocumentThumbnailPaths).mockResolvedValue({
      [path]: thumbnail
    });
    const wrapper = mount(TableImage, {
      props: { avaPath: path, avaAlt: 'Деталь' }
    });
    await flushPromises();

    expect(fetchDocumentThumbnailPaths).toHaveBeenCalledWith([path]);
    expect(wrapper.get('img').attributes('src')).toBe(
      getImageSource(thumbnail)
    );
  });

  it('ignores a late response after the row image changes', async (): Promise<void> => {
    let complete: (paths: Record<string, string>) => void;
    const first = new Promise<Record<string, string>>(resolve => {
      complete = resolve;
    });
    vi.mocked(fetchDocumentThumbnailPaths)
      .mockReturnValueOnce(first)
      .mockResolvedValue({ 'two.png': 'two.webp' });
    const wrapper = mount(TableImage, {
      props: { avaPath: 'one.png', avaAlt: 'Деталь' }
    });
    await Promise.resolve();
    await wrapper.setProps({ avaPath: 'two.png' });
    complete({ 'one.png': thumbnail });
    await flushPromises();

    expect(wrapper.get('img').attributes('src')).toBe(
      getImageSource('two.webp')
    );
  });

  it('supports the table preview without adding a wrapper around the image', async (): Promise<void> => {
    const wrapper = mount(TableImagePreview, {
      props: { src: 'one.png', alt: 'Комплектация' },
      attrs: { class: 'table-complect__image' }
    });
    await flushPromises();

    expect(wrapper.element.tagName).toBe('IMG');
    expect(wrapper.classes()).toContain('table-complect__image');
    expect(wrapper.attributes('src')).toBe(getImageSource(thumbnail));
  });
});
