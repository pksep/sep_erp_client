import { Node, mergeAttributes } from '@tiptap/core';
import { VueNodeViewRenderer } from '@tiptap/vue-3';
import FileAttachmentView from './FileAttachmentView.vue';

export interface FileAttachmentOptions {
  HTMLAttributes: Record<string, unknown>;
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    fileAttachment: {
      /**
       * Вставить файл-вложение
       */
      setFileAttachment: (attrs: {
        src: string;
        fileName: string;
        fileSize: number;
        mimeType: string;
      }) => ReturnType;
    };
  }
}

export const FileAttachment = Node.create<FileAttachmentOptions>({
  name: 'fileAttachment',
  group: 'block',
  atom: true,

  addOptions() {
    return {
      HTMLAttributes: {}
    };
  },

  addAttributes() {
    return {
      src: { default: null },
      fileName: { default: '' },
      fileSize: { default: 0 },
      mimeType: { default: '' }
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-file-attachment]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        'data-file-attachment': ''
      }),
      HTMLAttributes.fileName || 'file'
    ];
  },

  addNodeView() {
    return VueNodeViewRenderer(FileAttachmentView);
  },

  addCommands() {
    return {
      setFileAttachment:
        attrs =>
        ({ commands }) => {
          return commands.insertContent({
            type: this.name,
            attrs
          });
        }
    };
  }
});

export default FileAttachment;
