<template>
  <div class="nav-menu">
    <ul class="menu-ul scroll">
      <li class="item-lu" @click="toRouter('/product', $event)">
        <img src="@/assets/icons/Product.png" alt="" class="icon-li">
        <span class="text-item">Продукция НПО Автомотив</span>
      </li>
      <li class="item-lu" @click="toRouter('/resultwork', $event)">
        <img src="@/assets/icons/Results.png" alt="" class="icon-li">
        <span class="text-item">Результаты работы</span>
      </li>
      <li class="item-lu" @click="toRouter('/library', $event)">
        <img src="@/assets/icons/Library.png" alt="" class="icon-li">
        <span class="text-item">Библиотека</span>
      </li>
      <li class="item-lu" @click="toRouter('/issues', $event)">
        <img src="@/assets/icons/Personal.png" alt="" class="icon-li">
        <span class="text-item">Задачи</span>
      </li>
      <li class="item-lu" @click="toRouter('/cbed', $event)">
        <img src="@/assets/icons/AssemblyUnitsBase.png" alt="" class="icon-li">
        <span class="text-item">База сборочных едениц</span>
      </li>
      <li class="item-lu" @click="toRouter('/basedetals', $event)">
        <img src="@/assets/icons/PartsBase.png" alt="" class="icon-li">
        <span class="text-item">База деталей</span>
      </li>
      <li class="item-lu" @click="toRouter('/basematerial', $event)">
        <img src="@/assets/icons/MaterialsBase.png" alt="" class="icon-li">
        <span class="text-item">База материалов</span>
      </li>
      <li class="item-lu" @click="toRouter('/basetools', $event)">
        <img src="@/assets/icons/ToolsBase.png" alt="" class="icon-li">
        <span class="text-item">База инструмента и оснастки</span>
      </li>
      <li class="item-lu" @click="toRouter('/baseequipment', $event)">
        <img src="@/assets/icons/EquipmentBase.png" alt="" class="icon-li">
        <span class="text-item">База оборудования</span>
      </li>
      <li class="item-lu" @click="toRouter('/inventary', $event)">
        <img src="@/assets/icons/OperationsBase.png" alt="" class="icon-li">
        <span class="text-item">База техники и инвентаря</span>
      </li>
      <li class="item-lu" @click="toRouter('/baseprovider', $event)">
        <img src="@/assets/icons/SuppliersBase.png" alt="" class="icon-li">
        <span class="text-item">База поставщиков</span>
      </li>
      <li class="item-lu" @click="toRouter('/basebuyer', $event)">
        <img src="@/assets/icons/SuppliersBase.png" alt="" class="icon-li">
        <span class="text-item">База покупателей</span>
      </li>
      <li class="item-lu" @click="toRouter('/filebase', $event)">
        <img src="@/assets/icons/FilesBase.png" alt="" class="icon-li">
        <span class="text-item">База файлов</span>
      </li>
      <li class="item-lu" @click="toRouter('/issueshipment', $event)">
        <img src="@/assets/icons/Planning.png" alt="" class="icon-li">
        <span class="text-item">Задачи на отгрузку</span>
      </li>
      <li class="item-lu" @click="toRouter('/sclad', $event)">
        <img src="@/assets/icons/Warehouse.png" alt="" class="icon-li">
        <span class="text-item">Склад</span>
      </li>
      <li class="item-lu" @click="toRouter('/metalloworking', $event)">
        <img src="@/assets/icons/Production.png" alt="" class="icon-li">
        <span class="text-item">Металлообработка</span>
      </li>
      <li class="item-lu" @click="toRouter('/assembly', $event)">
        <img src="@/assets/icons/Аssembly.png" alt="" class="icon-li">
        <span class="text-item">Сборка</span>
      </li>
      <li class="item-lu">
        <img src="@/assets/icons/Reject.png" alt="" class="icon-li">
        <span class="text-item">Брак</span>
      </li>
      <li class="item-lu">
        <img src="@/assets/icons/Recycle.png" alt="" class="icon-li">
        <span class="text-item">Отходы</span>
      </li>
      <li class="item-lu">
        <img src="@/assets/icons/Refusal.png" alt="" class="icon-li">
        <span class="text-item">Списание</span>
      </li>
      <li class="item-lu">
        <img src="@/assets/icons/Reports.png" alt="" class="icon-li">
        <span class="text-item">Отчеты</span>
      </li>
      <li class="item-lu" @click="toRouter('/layot', $event)">
        <img src="@/assets/icons/Complaint.png" alt="" class="icon-li">
        <span class="text-item">Рекламация</span>
      </li>
      <li class="item-lu" @click="toRouter('/archive', $event)">
        <img src="@/assets/icons/Archive.png" alt="" class="icon-li">
        <span class="text-item">Архив</span>
      </li>
    </ul>
  </div>
</template>

<script>
import { eSelectSpan } from '../js/methods';

export default {
  methods: {
    toRouter(path, element) {
      const { parentElement } = element.target;
      if (parentElement.tagName == 'UL')
        return element.stopPropagation();

      this.select_li = eSelectSpan(this.select_li, parentElement, 'li_hover_select');

      this.$router.push(path);
    }
  }
}
</script>

<style>
.icon-li {
  width: 18px !important;
  height: 18px !important;
  padding-top: 8px;
  padding-bottom: 8px;
  margin-right: 5px;
}
.item-lu {

  padding-left: 10px;
  padding-right: 10px;
  padding-top: 4px;
  padding-bottom: 4px;

  list-style-type: none;
  display: flex;
  align-items: center;
  cursor: pointer;
  border-bottom: 1px solid #545454c7;
}
.item-lu:hover {
  background: #6a6a6a93;
}
.item-lu>span {
  width: 100%;
}

.li_hover_select {
  background: #6a6a6a93;
  color: #00f08c;
}
.nav-menu {
  background: #464646;
  color: #ececec;
  width: 200px;
  font-size: 12px;
  font-weight: bold;
  user-select: none;
  float: left;
  position: fixed;
  height: 100vh;
  z-index: 1;
}
ul {
  padding-top: 10px;
  padding-bottom: 50px;
  margin-top: 0px;
  height: 100%;
  overflow: auto;
  padding-left: 0px;
}
</style>