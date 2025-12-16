import { Pipe, PipeTransform } from '@angular/core';
import { Equipment } from '../model/equipment.model';


// tekst filter unutar html-a, potrebno za tour-equipment-selector
@Pipe({ name: 'filterEquipment' })
export class FilterEquipmentPipe implements PipeTransform {
  transform(items: Equipment[], search: string): Equipment[] {
    if (!items) return [];
    if (!search) return items;
    const term = search.toLowerCase();
    return items.filter(i => i.name.toLowerCase().includes(term));
  }
}
