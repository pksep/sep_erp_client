export default function translateTypeObject(t) {
  console.log('type: ', t);
  const type = t.toLowerCase();

  switch (type) {
    case 'product':
      return 'Изделие';
    case 'cbed':
      return 'Сборка';
    case 'detal':
      return 'Деталь';
    case 'equipment':
      return 'Оборудование';
    case 'provider':
      return 'Поставщик';
    case 'document':
      return 'Файл';
    case 'material':
      return 'Материал';
    case 'instrument':
      return 'Инструмент';
    case 'tech_process':
      return 'Технологический процесс';
    case 'buyer':
      return 'Покупатель';
    case 'inventary':
      return 'Инструмент и Инвентарь';
    case 'shipment':
      return 'Задача на отгрузку';
    case 'metaloworking':
      return 'Металлообработка';
    case 'ass':
      return 'Сборка';
    case 'working_item':
      return 'Задача на производство';
    case 'operation':
      return 'Операция';
    case 'mark':
      return 'Отметка об выполнении';
  }
}
