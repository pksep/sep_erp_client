import { describe, expect, it } from 'bun:test';
import { getFileReadBaseUrl, resolveFileReadUrl } from '../src/utils/file-url';

const storageBase = 'https://dev.pksep.ru/s3/erp//';
const readBase = 'https://dev.pksep.ru/api/s3/erp//';

describe('private file URLs', () => {
  it.each([
    [storageBase, 'https://dev.pksep.ru/', readBase],
    [
      'http://localhost:9000/sep-local/',
      'http://localhost:5000/',
      'http://localhost:5000/api/s3/sep-local/'
    ],
    [
      'https://erp.test/api/s3/erp/',
      'https://erp.test/',
      'https://erp.test/api/s3/erp/'
    ]
  ])('routes %s through the existing ERP API', (storage, server, expected) => {
    expect(getFileReadBaseUrl(storage, server)).toBe(expected);
  });

  it.each([
    ['avatar.jpg', `${readBase}avatar.jpg`],
    ['/avatar.jpg', `${readBase}/avatar.jpg`],
    [
      `${storageBase}folder/a%20b.jpg?versionId=1`,
      `${readBase}folder/a%20b.jpg?versionId=1`
    ],
    [`${readBase}avatar.jpg`, `${readBase}avatar.jpg`],
    [
      '/s3/comments-prod//file.pdf',
      'https://dev.pksep.ru/api/s3/comments-prod//file.pdf'
    ],
    ['/api/s3/erp//avatar.jpg', `${readBase}avatar.jpg`],
    [
      'https://dev.pksep.ru/s3/comments-prod/file.pdf',
      'https://dev.pksep.ru/api/s3/comments-prod/file.pdf'
    ],
    [
      'https://other.test/s3/erp/file.jpg',
      'https://other.test/s3/erp/file.jpg'
    ],
    [
      'https://dev.pksep.ru/img/avatar.svg',
      'https://dev.pksep.ru/img/avatar.svg'
    ],
    [
      'https://dev.pksep.ru.evil.test/s3/erp/a.jpg',
      'https://dev.pksep.ru.evil.test/s3/erp/a.jpg'
    ],
    ['blob:preview', 'blob:preview'],
    ['//other.test/file.jpg', 'https://other.test/file.jpg'],
    ['data:image/png;base64,AA==', 'data:image/png;base64,AA==']
  ])(
    'resolves %s without changing the object key or external URLs',
    (path, expected) => {
      expect(resolveFileReadUrl(path, storageBase, readBase)).toBe(expected);
    }
  );

  it('maps configured local MinIO links and keeps another bucket/host external', () => {
    const storage = 'http://localhost:9000/sep-local/';
    const read = 'http://localhost:5000/api/s3/sep-local/';

    expect(resolveFileReadUrl(`${storage}/folder/a.pdf`, storage, read)).toBe(
      `${read}/folder/a.pdf`
    );
    const other = 'http://localhost:9000/another/file.pdf';
    expect(resolveFileReadUrl(other, storage, read)).toBe(other);
  });
});
