import { IFile } from '@/stores/interfaces/files';
import Req from '@/utils/req';
import { defineStore } from 'pinia';

let abortController: AbortController | null = null;

export const useFilesStore = defineStore('files', {
    state: () => ({
        _files: [],
        _filesByParams: [],
        _filesByParamCount: 0,
        _oneSelectedFile: null
    }),
    getters: {
        filesByParams: state => state._filesByParams,
        filesByParamsCount: state => state._filesByParamCount,
        getOneSelectedFile: state => state._oneSelectedFile
    },
    actions: {
        async fetchFilesByParams(data) {
            if (abortController) {
                abortController.abort(false);
            }

            abortController = new AbortController();
            const signal = abortController.signal;

            try {
                const res = await Req(`api/documents/param`, {
                    method: 'POST',
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(data),
                    signal
                });

                if (!res.ok) {
                    return false;
                }

                const result = await res.json();
                this.updateFilesByParam(result);
                abortController = null;

                return true;
            } finally {
                abortController = null;
            }
        },

        async fetchAvaChange(id) {
            const res = await Req(`api/documents/avachanges/${id}`);
            if (!res.ok) return false;
            return true;
        },

        async checkNameUniq(name: string) {
            const res = await Req(`api/documents/name/check`, {
                method: 'post',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name: name.trim() })
            });
            if (!res.ok) return false;

            return await res.json();
        },

        async pushDocuments(data): Promise<IFile[]> {
            const res = await Req(`api/documents/add`, {
                method: 'post',
                body: data
            });
            if (!res.ok) return;
            const respons = await res.json();
            return respons;
        },

        async bannedFiles(data: { id: number; unpin?: boolean }) {
            const unpin = Boolean(data.unpin);
            const res = await Req(`api/documents/${data.id}/${unpin}`, {
                method: 'delete'
            });

            const content = await res.json();

            if (!res.ok) {
                return { type: 'e', message: 'Произошла ошибка при изменении' };
            }
            if (content.ban) {
                return { type: 's', message: 'Файл отправлен в архив' };
            }
            return { type: 's', message: 'Файл возвращен из архива' };
        },

        async fetchFileById(id: number, light = false) {
            const res = await Req(`api/documents/${id}/${light}`);

            const result = await res.json();
            if (!res.ok) return false;
            this.setOneSelectedFile(result);
            return result;
        },

        async checkedType({ id, type }) {
            const res = await Req(`api/documents/editype`, {
                method: 'post',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    id,
                    type
                })
            });

            if (!res.ok)
                return {
                    type: 'e',
                    message: 'Произошла ошика при изменении типа файла'
                };

            return { type: 's', message: 'Тип успешно изменен' };
        },

        async updateDataFile(data) {
            const res = await Req(`api/documents/update`, {
                method: 'post',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            if (!res.ok) return false;
            const updatedFile = await res.json();

            const index = this._filesByParams.findIndex(
                file => file.id === updatedFile.id
            );
            if (index !== -1) {
                this._filesByParams[index] = updatedFile;
            }
            return true;
        },

        async setDetalForFile(data) {
            await Req(`api/documents/setdetal/`, {
                headers: {
                    'Content-Type': 'application/json'
                },
                method: 'PUT',
                body: JSON.stringify(data)
            });
        },
        clearAllFiles() {
            this._filesByParams = [];
        },

        updateFilesByParam(files) {
            this._filesByParams = this._filesByParams.concat(files.rows);
            this._filesByParamCount = files.count;
        },
        setOneSelectedFile(file) {
            this._oneSelectedFile = file;
        }
    }
});
