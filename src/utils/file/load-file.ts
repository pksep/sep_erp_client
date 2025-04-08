type LoadFile = {
  (file: File): void;
  (blob: Blob, name: string): void;
};

/**
 * @overload
 * @param {File} file
 * @returns {void}
 */
/**
 * @overload
 * @param {Blob} Blob
 * @param {string} [name]
 * @returns {void}
 */

/**
 * Функция загружающая файл
 * @param blobOrFile
 * @param name
 */
const loadFile: LoadFile = (blobOrFile: Blob | File, name?: string): void => {
  const url = window.URL.createObjectURL(blobOrFile);
  const link = document.createElement('a');
  link.href = url;
  if (blobOrFile instanceof File) {
    link.download = blobOrFile.name;
  } else {
    link.download = name;
  }
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

export default loadFile;
