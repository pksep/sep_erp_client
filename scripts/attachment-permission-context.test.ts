import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { parse } from '@vue/compiler-sfc';
import { compile } from '@vue/compiler-dom';
import * as Vue from 'vue';
import * as shared from '@pksep/zod-shared';

describe('attachment permission context in entity modals', () => {
  it.each([
    ['Company/ModalCompany.vue', 'files.attachments.company'],
    ['Sclad/ComingToSclad/WaybillTemplateModal.vue', 'files.attachments.waybill'],
    [
      'Sclad/IssueToPull/ModalShComlitUpdate.vue',
      'files.attachments.shipment-completion'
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
    // Исполняем реальный шаблон с установленной версией библиотеки:
    // совпадение текста не обнаруживает отсутствующий runtime-export.
    const { code } = compile(attachment!, { mode: 'function' });
    const render = new Function('Vue', code)({
      ...Vue,
      resolveComponent: () => 'AttachFileComponent'
    });
    const vnode = render({
      ...shared,
      props: { dataTestid: 'attachment' },
      state: { entity: { documents: [] }, documents: [], isEdit: true },
      stateNew: { documents: [] },
      isEdit: true
    }, []);
    expect(vnode.props['permission-resource']).toBe(resource);
  });
});
