import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { parse } from '@vue/compiler-sfc';

describe('attachment permission context in entity modals', () => {
  it.each([
    ['Company/ModalCompany.vue', 'FilesAttachmentsCompany'],
    ['Sclad/ComingToSclad/WaybillTemplateModal.vue', 'FilesAttachmentsWaybill'],
    [
      'Sclad/IssueToPull/ModalShComlitUpdate.vue',
      'FilesAttachmentsShipmentCompletion'
    ]
  ])('%s passes its own resource to the shared file controls', (path, resource) => {
    // Проверяем привязку в шаблоне, где потеря контекста отключала attach/detach.
    const source = readFileSync(
      new URL(`../src/components/${path}`, import.meta.url),
      'utf8'
    );
    const { descriptor, errors } = parse(source);
    expect(errors).toEqual([]);
    const attachment = descriptor.template?.content.match(
      /<AttachFileComponent\b[\s\S]*?\/>/
    )?.[0];
    expect(attachment).toBeDefined();
    expect(attachment).toMatch(
      new RegExp(`:permission-resource="\\s*PermissionResource\\.${resource}\\s*"`)
    );
  });
});
