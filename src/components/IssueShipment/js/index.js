import { PATH_TO_FILE_CDN } from '@/js/path';
import store from '@/store/index';
import router from '@/router/index';
import { createPinia, setActivePinia } from 'pinia';
import { useMaterialStore } from '@/stores/material';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';

const cbedStore = useCbedStore();
const pinia = createPinia();
setActivePinia(pinia);
const materialStore = useMaterialStore();

const detalStore = useDetalStore();
let recursive = false;

/* main
 * Сюда попадает очередное ИЗДЕЛИЕ
 * Рекурсивно подсчитывает количество СБ и Д в изделии или СБ
 */
async function checkedJsonList(izd, state, firstCalled = false) {
  if (!state) return false;

  recursive = checkPath();

  if (izd.listCbed) {
    const list_cbed = JSON.parse(izd.listCbed);
    // Если нет сборок в связях - берем их из списка сборок
    if (!izd.cbeds)
      izd.cbeds = list_cbed.map(el => {
        return {
          ...el.cb,
          articl: el.art
        };
      });

    // Добавляем каждую сборку в список
    await pushElement(izd.cbeds, list_cbed, 'cbed', state, firstCalled);

    // Пробегаемся по писку сборок и получаем для
    // них полные данне, чтобы рекурсивно получить содержимое
    for (const cb of list_cbed) {
      const res = await cbedStore.getOneCbEdSpetification({
        id: cb.cb.id,
        is_full: true
      });
      const materials = recursive
        ? { materials: [] }
        : await cbedStore.getOneCbEdField({
            fields: 'materials',
            id: cb.cb.id
          });

      if (!res) continue;
      res.materials = materials.materials;
      await parserListIzd(res, cb.kol, state);
    }
  }

  // Проходим по деталям
  if (izd.detals && izd.detals.length && izd.listDetal) {
    const list_detals = JSON.parse(izd.listDetal);
    for (const det in list_detals) {
      const res = await detalStore.getOneDetalSpetification({
        id: list_detals[det].det.id,
        is_full: true
      });
      for (const item of izd.detals) {
        if (item.id == res.id) item.articl = res.articl;
      }

      for (let i = 0; i < list_detals[det].kol; i++) {
        if (recursive) break;

        let mat_true = false;
        let material_find;
        let LEN = 0;
        let MASS = 0;
        for (const material of res.materials) {
          if (material.id == res.mat_zag) {
            mat_true = true;
            material_find = material;
            list_detals[det].det.zag = material;
            LEN = Number(res?.workpiece_characterization?.length) / 1000 || 0;
            MASS = Number(res?.workpiece_characterization?.mass || 0);
          }
        }
        if (mat_true) {
          let parse_str;
          if (res.materialList) {
            parse_str = JSON.parse(res.materialList);
            parse_str.push({
              art: 1,
              mat: {
                id: material_find.id,
                name: material_find.name,
                LEN,
                MASS
              },
              kol: 1
            });
            parse_str = JSON.stringify(parse_str);
          } else
            parse_str = JSON.stringify([
              {
                art: 1,
                mat: {
                  id: material_find.id,
                  name: material_find.name,
                  LEN,
                  MASS
                },
                kol: 1
              }
            ]);

          mat_true = false;
          await checkedJsonList({ ...res, materialList: parse_str }, state);
        } else await checkedJsonList(res, state);
      }
      if (det == list_detals.length - 1)
        await pushElement(izd.detals, list_detals, 'detal', state, firstCalled);
    }
  }

  // Проходим по материалам
  if (izd.materials && izd.materials.length && izd.materialList && !recursive)
    await parseMaterialList(izd, izd.materialList, state);

  if (izd.materials && izd.materials.length && izd.listPokDet && !recursive)
    await parseMaterialList(izd, izd.listPokDet, state);
}

async function parseMaterialList(izd, materialJson, state) {
  try {
    const list_material = JSON.parse(materialJson);
    await pushElement(izd.materials, list_material, 'material', state);
  } catch (e) {
    console.error(e);
  }
}
/**
 * Добавляем материал СБ Деталь или материал
 *
 * @param {} elements Список самих элементов в связях
 * @param {*} list_pars Список элементов в Спецификации
 * @param {*} type Тип cbed, detal or material
 * @param {*} state
 * @returns
 */
async function pushElement(
  elements,
  list_pars,
  type,
  state,
  firstCalled = false
) {
  if (!state) return false;
  // Проходим по массиву полных объектов
  for (const element of elements) {
    let kol = 1;
    let find = false;
    element.type = type;
    element.obj = { id: element.id, articl: element.articl || element.art };

    // Проходим по распарсеному списку
    for (const item of list_pars) {
      let id;
      switch (type) {
        case 'cbed':
          id = item.cb.id;
          break;
        case 'detal':
          id = item.det.id;
          break;
        case 'material':
          if (recursive) continue;
          element.LEN = item.mat.LEN;
          element.MASS = item.mat.MASS;
          id = item.mat.id;
          break;
      }

      if (element.id == id) {
        find = true;
        kol = Number(item.kol);
        if (type == 'detal') element.zag = item?.det?.zag;
      }
    }
    if (!find) continue;

    const arr =
      recursive && !firstCalled
        ? state.list_hidden_cbed_detal
        : state.list_cbed_detal;

    // Проверяем на повторение в основном массиве
    let check = true;
    const cDubl = checkDublecate(arr, element);

    if (cDubl !== null) {
      arr[cDubl].kol += Number(kol);
      if (type == 'material') {
        if (element.LEN)
          arr[cDubl].obj.LEN = Number(arr[cDubl].obj.LEN) + Number(element.LEN);
        if (element.MASS)
          arr[cDubl].obj.MASS =
            Number(arr[cDubl].obj.MASS) + Number(element.MASS);
      }
      check = false;
    }

    if (check) await chechAndAddElement(arr, element, kol, type);
  }

  // Проверка и добавление элемента
  async function chechAndAddElement(arr, element, kol, type) {
    const check_dublecate = checkDublecate(arr, element);
    if (check_dublecate) arr[check_dublecate].kol += Number(kol);
    else {
      let ava_path;
      if (type == 'detal' || type == 'cbed') {
        if (type == 'detal') {
          ava_path = await detalStore.fetchDetalAva(element.id);
          const detalFolder = await detalStore.fetchIncludesAttributesDetal({
            id: element.id,
            attributes: ['id', 'workpiece_characterization']
          });
          if (detalFolder) Object.assign(element, detalFolder);
        }

        if (type == 'cbed') ava_path = await cbedStore.fetchCbedAva(element.id);
      }
      if (ava_path)
        ava_path = `${ava_path?.path ? PATH_TO_FILE_CDN + ava_path.path : ''}`;

      if (type == 'material') {
        const res = await materialStore.fetchGetOneMaterial({
          id: element.id,
          light: true
        });
        element['subtypeMaterial'] = res?.subtypeMaterial || null;
        element['typeMaterial'] = res?.typeMaterial || null;
        const check_dublecate = checkDublecate(arr, element);
        if (!check_dublecate) {
          arr.push({
            type,
            obj: { ...element },
            kol: Number(kol),
            ava_path
          });
        }
      } else {
        arr.push({
          type,
          obj: { ...element },
          kol: Number(kol),
          ava_path
        });
      }
    }
  }
}

/**
 * Осуществляем проверку на дублирование
 */
function checkDublecate(arr, res) {
  for (const inx in arr) {
    if (arr[inx].obj.id == res.obj.id && arr[inx].type == res.type) return inx;
  }
  return null;
}

/**
 * Сюда попадает изделие с сборками и деталями
 * Парсит комплектацию СБ или Д
 */
async function parserListIzd(res, kol = 1, state) {
  try {
    const cbeds = res.listCbed ? JSON.parse(res.listCbed) : [];
    const detals = res.listDetal ? JSON.parse(res.listDetal) : [];
    if (cbeds.length) {
      for (const inx in cbeds) {
        const ress = await store.dispatch('getOneCbEdSpetification', {
          id: cbeds[inx].cb.id,
          is_full: false
        });
        if (ress) cbeds[inx] = ress;
      }
    }
    if (detals.length) {
      for (const inx in detals) {
        detals[inx] = detals[inx].det;
        detals[inx].articl = res.articl || '';
      }
    }
    for (let i = 0; i < kol; i++)
      await checkedJsonList({ ...res, cbeds, detals }, state, false);
  } catch (e) {
    console.error(e);
  }
}

function checkPath() {
  const path = router.currentRoute.value.path.split('/');
  if (path.length && path.length > 1 && path[1] == 'addorder') {
    return true;
  }
  return false;
}

export { checkedJsonList, parserListIzd, pushElement };
