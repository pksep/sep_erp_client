import type { Directive, DirectiveBinding } from 'vue';
import type { CrmNativeLabel } from '../interface/crm-form';

/** Связывает подпись/ошибку с нативным полем внутри используемой ERP-версии YUI. */
function applyNativeLabel(
  element: HTMLElement,
  binding: DirectiveBinding<CrmNativeLabel>
): void {
  const target = element.matches('input, textarea')
    ? element
    : element.querySelector('input:not([type="hidden"]), textarea');

  if (!target) return;

  // YInput не предоставляет числовой тип в своём API. Настраиваем его нативное поле,
  // сохраняя оболочку YUI и десятичную строку без преобразования в Number.
  if (target instanceof HTMLInputElement) {
    if (binding.value.numericStep) {
      target.type = 'number';
      target.step = binding.value.numericStep;
      target.inputMode =
        binding.value.numericStep === '1' ? 'numeric' : 'decimal';
    } else if (binding.oldValue?.numericStep) {
      if (target.type === 'number') target.type = 'text';
      target.removeAttribute('step');
      target.removeAttribute('inputmode');
    }
  }

  target.setAttribute('aria-labelledby', binding.value.labelId);
  target.setAttribute('aria-invalid', String(Boolean(binding.value.errorId)));

  if (binding.value.errorId) {
    target.setAttribute('aria-describedby', binding.value.errorId);
  } else {
    target.removeAttribute('aria-describedby');
  }
}

export const nativeLabel: Directive<HTMLElement, CrmNativeLabel> = {
  mounted: applyNativeLabel,
  updated: applyNativeLabel
};
