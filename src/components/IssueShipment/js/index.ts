import { PATH_TO_FILE_CDN } from '@/utils/path';
import router from '@/router/index';
import { useMaterialStore } from '@/stores/material';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';

const store = () => {
  return {
    cbedStore: useCbedStore(),
    materialStore: useMaterialStore(),
    detalStore: useDetalStore()
  };
};

let recursive = false;

/* main
 * Сюда попадает очередное ИЗДЕЛИЕ
 * Рекурсивно подсчитывает количество СБ и Д в изделии или СБ
 */
async function checkedJsonList(
  izd: any,
  state,
  firstCalled: boolean = false
): Promise<boolean | void> {
  if (!state) return false;
  const scopedIzd = { ...izd };
  recursive = checkPath();
  const { cbedList, detalList } = await parseListsToForamt(
    scopedIzd?.listCbed,
    scopedIzd?.listDetal
  );
  if (scopedIzd.listCbed) {
    // Если нет сборок в связях - берем их из списка сборок
    if (!scopedIzd.cbeds?.length) scopedIzd.cbeds = cbedList.slice();

    // Добавляем каждую сборку в список
    await pushElement(scopedIzd.cbeds, cbedList, 'cbed', state, firstCalled);

    // Пробегаемся по списку сборок и получаем для
    // них полные данне, чтобы рекурсивно получить содержимое
    for (const cb of cbedList) {
      const res = await store().cbedStore.getOneCbEdSpetification({
        id: cb.id,
        is_full: true
      });
      const materials = recursive
        ? { materials: [] }
        : await store().cbedStore.getOneCbEdField({
            fields: 'materials',
            id: cb.id
          });

      if (!res) continue;
      res.materials = materials.materials;
      await parserListIzd(res, cb.quantity, state);
    }
  }

  // Проходим по деталям
  if (scopedIzd.listDetal) {
    if (!scopedIzd.detals?.length) scopedIzd.detals = detalList.slice();
    for (const det of detalList) {
      const res = await store().detalStore.getOneDetalSpetification({
        id: det.id,
        is_full: true
      });
      for (const item of scopedIzd.detals) {
        if (item.id == res.id) item.designation = res.designation;
      }

      for (let i = 0; i < det.quantity; i++) {
        if (recursive) break;

        let mat_true = false;
        let material_find;
        let LEN = 0;
        let MASS = 0;
        for (const material of res.materials) {
          if (material.id == res.mat_zag) {
            mat_true = true;
            material_find = material;
            det.zag = material;
            LEN = Number(res?.workpiece_characterization?.length) / 1000 || 0;
            MASS = Number(res?.workpiece_characterization?.mass || 0);
          }
        }
        if (mat_true) {
          let parse_str;
          if (res.materialList) {
            parse_str = res.materialList;
            parse_str.push({
              designation: 1,
              id: material_find.id,
              name: material_find.name,
              LEN,
              MASS,
              quantity: 1
            });
            parse_str = JSON.stringify(parse_str);
          } else
            parse_str = JSON.stringify([
              {
                designation: 1,
                id: material_find.id,
                name: material_find.name,
                LEN,
                MASS,
                quatity: 1
              }
            ]);

          mat_true = false;
          await checkedJsonList({ ...res, materialList: parse_str }, state);
        } else await checkedJsonList(res, state);
      }
      const fineIndexOfDet = detalList.findIndex(detal => detal.id === det.id);

      if (fineIndexOfDet === detalList.length - 1)
        await pushElement(
          scopedIzd.detals,
          detalList,
          'detal',
          state,
          firstCalled
        );
    }
  }

  // Проходим по материалам
  if (
    scopedIzd.materials &&
    scopedIzd.materials.length &&
    scopedIzd.materialList &&
    !recursive
  )
    await parseMaterialList(scopedIzd, scopedIzd.materialList, state);

  if (
    scopedIzd.materials &&
    scopedIzd.materials.length &&
    scopedIzd.listPokDet &&
    !recursive
  )
    await parseMaterialList(scopedIzd, scopedIzd.listPokDet, state);
}

async function parseMaterialList(izd, materialJson, state) {
  try {
    const list_material = materialJson;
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
    let quantity = 1;
    let find = false;
    element.type = type;
    element.obj = { id: element.id, designation: element.designation };
    // Проходим по распарсеному списку

    for (const item of list_pars) {
      let id;
      switch (type) {
        case 'cbed':
          id = item.id;
          break;
        case 'detal':
          id = item.id;
          break;
        case 'material':
          if (recursive) continue;
          element.LEN = item.LEN;
          element.MASS = item.MASS;
          id = item.id;
          break;
      }

      if (element.id == id) {
        find = true;
        quantity = Number(item?.kol || item?.quantity);
        if (type == 'detal') element.zag = item?.zag;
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
      arr[cDubl].kol += Number(quantity);
      if (type == 'material') {
        if (element.LEN)
          arr[cDubl].obj.LEN = Number(arr[cDubl].obj.LEN) + Number(element.LEN);
        if (element.MASS)
          arr[cDubl].obj.MASS =
            Number(arr[cDubl].obj.MASS) + Number(element.MASS);
      }
      check = false;
    }

    if (check) await chechAndAddElement(arr, element, quantity, type);
  }

  // Проверка и добавление элемента
  async function chechAndAddElement(arr, element, quantity, type) {
    const check_dublecate = checkDublecate(arr, element);
    if (check_dublecate) arr[check_dublecate].kol += Number(quantity);
    else {
      let ava_path;
      if (type == 'detal' || type == 'cbed') {
        if (type == 'detal') {
          ava_path = await store().detalStore.fetchDetalAva(element.id);
          const detalFolder =
            await store().detalStore.fetchIncludesAttributesDetal({
              id: element.id,
              attributes: ['id', 'workpiece_characterization']
            });
          if (detalFolder) Object.assign(element, detalFolder);
        }

        if (type == 'cbed')
          ava_path = await store().cbedStore.fetchCbedAva(element.id);
      }
      if (ava_path)
        ava_path = `${ava_path?.path ? PATH_TO_FILE_CDN + ava_path.path : ''}`;

      if (type == 'material') {
        const res = await store().materialStore.fetchGetOneMaterial({
          id: element.id,
          light: true
        });
        element['subtypeMaterial'] = res?.subtypeMaterial || null;
        element['typeMaterial'] = res?.typeMaterial || null;
        const check_dublecate = checkDublecate(arr, element);
        if (!check_dublecate) {
          arr.push({
            type,
            obj: {
              id: element.id,
              name: element.name,
              designation: element.designation
            },
            kol: Number(quantity),
            ava_path
          });
        }
      } else {
        arr.push({
          type,
          obj: {
            id: element.id,
            name: element.name,
            designation: element.designation
          },
          kol: Number(quantity),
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
const parseListsToForamt = (cbedListFromProp = [], detalListFromProp = []) => {
  let cbedList = [];
  let detalList = [];

  if (typeof cbedListFromProp === 'string') {
    cbedList = JSON.parse(cbedListFromProp).map(currentObject => {
      return {
        id: currentObject.cb.id,
        designation: currentObject.designation,
        quantity: currentObject.kol,
        units: currentObject.ez,
        name: currentObject.cb.name
      };
    });
  } else {
    cbedList = cbedListFromProp || [];
  }
  if (typeof detalListFromProp === 'string') {
    detalList = JSON.parse(detalListFromProp).map(currentObject => {
      return {
        id: currentObject.det.id,
        designation: currentObject.designation,
        quantity: currentObject.kol,
        units: currentObject.ez,
        name: currentObject.det.name
      };
    });
  } else {
    detalList = detalListFromProp || [];
  }
  return { cbedList, detalList };
};

/**
 * Сюда попадает изделие с сборками и деталями
 * Парсит комплектацию СБ или Д
 */
async function parserListIzd(res, quantity = 1, state) {
  try {
    const { cbedList, detalList } = await parseListsToForamt(
      res?.listCbed,
      res?.listDetal
    );
    const cbeds = [];
    cbedList.forEach(async cbed => {
      const ress = await store().cbedStore.getOneCbEdSpetification({
        id: cbed.id,
        is_full: false
      });
      if (ress) cbeds.push(ress);
    });

    for (let i = 0; i < quantity; i++)
      await checkedJsonList({ ...res, cbeds, detalList }, state, false);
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
