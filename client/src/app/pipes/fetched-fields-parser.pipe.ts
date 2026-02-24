import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'fetchedFieldsParser',
  standalone: true
})
export class FetchedFieldsParserPipe implements PipeTransform {

  transform(value: { column: number, row: number }[]): any[][] {

    let array = value.reduce((acc: any[], curr: any) => {
      if (!acc[curr.row]) acc[curr.row] = []
      acc[curr.row].push(curr)
      return acc
    }, [])

    array.forEach(rows => rows.sort((a: any, b: any) => a.col == b.col ? a.row == b.row : a.col - b.col))

    return array;
  }

}
