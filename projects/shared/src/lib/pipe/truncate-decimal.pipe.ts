import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  standalone: true,

  name: 'truncateDecimal'
})
export class TruncateDecimalPipe implements PipeTransform {
  transform(value: number): number {
    return Math.floor(value); // Truncate the decimal part
  }
}
