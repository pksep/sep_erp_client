import type { ModelContact } from '@pksep/zod-shared';

export interface ModalListContactProps {
  defaultContacts?: ModelContact[];
  dataTestid?: string;
  single?: boolean;
}

export interface ModalListContactState {
  openModal: boolean;
  selectedContacts: ModelContact[];
}
