import { prng, prng_32 } from "./random";

function shuffle(arr, idx_start: number, idx_end: number, rfn: Generator<number>) {
  for(let i=idx_start; i < idx_end; i++) {
    let j = 1 + i + (prng_32(rfn) % (idx_end-i))
    let tmp = arr[i];
    arr[i]  = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function columnAllowed(square, column: number, rowlimit: number, alphabet: string) {
  const notAllowed = square.slice(1, rowlimit).map(row => row[column]);
  return alphabet
    .split('')
    .filter(c => !notAllowed.includes(c))
    .join('');
}

function rowAllowed(row, columnlimit: number, alphabet: string) {
  const notAllowed = row.slice(1, columnlimit);
  return alphabet
    .split('')
    .filter(c => !notAllowed.includes(c))
    .join('');
}

export async function generateSquare(state, m): Promise<string[][]> {
  const secret = state.secret.value;

      // state.square = (await generateSquare(state.secret.value))
      //   .map(row => row.join(' '))
      //   .join('\n');

  const rfn = prng(secret);
  const numbers = "0123456789";
  const special = "!@#$%^&*()._-";
  const alphabet = "abcdefghijklmnopqrstuvwxyz";

  const alphadict = alphabet// + alphabet.toUpperCase();
  const size = alphadict.length + 2;

  // while(alphadict.length < (size-2)) alphadict += alphadict;
  // alphadict = alphadict.slice(0, size-2);

  // Base square
  const rows = new Array(size).fill(0).map((_, y) => new Array(size).fill(0).map((_, x) => {

    // Left side
    if (x === 0) {
      if (y === 0 || y === (size-1)) return ' ';
      return special[(y-1) % special.length];
    }
    // Right side
    if (x === (size-1)) {
      if (y === 0 || y === (size-1)) return ' ';
      return special[(special.length - 1) - ((y-1) % special.length)];
    }

    // Top side
    if (y === 0) {
      if (x === 0 || x === (size-1)) return ' ';
      return numbers[(x-1) % numbers.length];
    }
    // Bottom side
    if (y === (size-1)) {
      if (x === 0 || x === (size-1)) return ' ';
      return numbers[(numbers.length - 1) - ((x-1) % numbers.length)];
    }

    return ' '; //alphadict[ ((y-1)+(x-1)) % alphadict.length ];
  }));

  // Shuffle numbers
  shuffle(rows[0], 1, size-2, rfn);
  shuffle(rows[size-1], 1, size-2, rfn);

  // Shuffle specials
  shuffle(rows.map(r => r[0     ]), 1, size-2, rfn).forEach((v, i) => { rows[i][0     ] = v; });
  shuffle(rows.map(r => r[size-1]), 1, size-2, rfn).forEach((v, i) => { rows[i][size-1] = v; });

  // Build randomized rows
  for(let i=1; i < size-1; i++) {
    let tries   = 0;
    let choices = new Array(size).fill(0);
    let rowdict = shuffle(alphadict.split(''), 0, alphadict.length, rfn).join('');
    // let rowdict = alphadict;

    for(let j = 1; j < size - 1; j++) {
      const localdict = rowAllowed(rows[i], j, columnAllowed(rows, j, i, rowdict));

      if (!(tries%1e4)) {
        await new Promise(r => setTimeout(r,0));
        state.square = rows.map(row => row.join(' ')).join('\n');
        m.redraw();
      }

      // if (!((tries+1)%2e5)) {
      //   for(let n = 1; n < size-1; n++) rows[i][n] = ' ';
      //   rowdict = shuffle(alphadict.split(''), 0, alphadict.length, rfn).join('');
      //   choices = new Array(size).fill(0);
      //   j       = 0;
      //   tries   = 0;
      //   continue;
      // }

      if (choices[j] > localdict.length-1) {
        for(let n = j; n < size-1; n++) rows[i][n] = ' ';
        choices[j] = 0;
        choices[j-1]++;
        j -= 2;
        tries++;
        continue;
      }

      rows[i][j] = localdict[choices[j]];
    }

    state.square = rows.map(row => row.join(' ')).join('\n');
    m.redraw();
  }

  // TODO: randomize capitalization

  // // Shuffle square to insert entropy
  // for(let round = 0; round < 10; round++) {

  //   // Shuffle rows
  //   for(let i=1; i < (size-1); i++) {
  //     let j = 0;
  //     while(j == 0 || j >= (size-1)) j = rfn.next().value;
  //     for(let x=0; x < size; x++) {
  //       let tmp    = rows[i][x];
  //       rows[i][x] = rows[j][x];
  //       rows[j][x] = tmp;
  //     }
  //   }

  //   // Shuffle columns
  //   for(let i=1; i < (size-1); i++) {
  //     let j = 0;
  //     while(j == 0 || j >= (size-1)) j = rfn.next().value;
  //     for(let y=0; y < size; y++) {
  //       let tmp    = rows[y][i];
  //       rows[y][i] = rows[y][j];
  //       rows[y][j] = tmp;
  //     }
  //   }
  // }

  return rows;
}

enum Direction {
  Up    = 0b0001,
  Down  = 0b0010,
  Left  = 0b0100,
  Right = 0b1000,
};

enum Axis {
  Vertical   = Direction.Up   | Direction.Down,
  Horizontal = Direction.Left | Direction.Right,
};

export async function generatePassword(context: string, secret: string): string|false {
  // if (!context) return false;
  // if (!secret) return false;
  return false;

  // const square = await generateSquare(secret);

  // // Build special character mapping
  // const specials    = square.slice(1,square.length-1).map(row => row[0]);
  // const _dot        = square[specials.indexOf('.')+1][1];
  // const _dash       = square[specials.indexOf('-')+1][1];
  // const _underscore = square[specials.indexOf('_')+1][1];

  // // Prep context, replacing special characters & removing www. for consistency
  // const tokens = context.split('.');
  // if (tokens[0] === 'www') tokens.shift();
  // context = tokens
  //   .join(_dot)
  //   .split('-').join(_dash)
  //   .split('_').join(_underscore)
  //   ;

  // // Excludes special characters
  // const rows = square
  //   .slice(1,square.length-1)
  //   .map(row => row.slice(1,row.length-1).join(''))
  //   ;
  // const columns = square
  //   .map((row,y) => row.map((_,x) => square[x][y]))
  //   .slice(1, square.length-1)
  //   .map(column => column.slice(1,column.length-1).join(''))
  //   ;

  // const rowsReverse    = rows   .map(row    => row   .split('').reverse().join(''));
  // const columnsReverse = columns.map(column => column.split('').reverse().join(''));

  // // Find path starting position
  // let direction: Axis|Direction = Axis.Horizontal;
  // let position  = {
  //   x: rows[0].toLowerCase().indexOf(context.toLowerCase().charAt(0)),
  //   y: 0
  // };

  // // Follow path to get encoder starting position
  // for(let i = 1; i < context.length; i++) {
  //   const char = context.charAt(i);

  //   let mappedIncrement: string|null = null;
  //   let mappedDecrement: string|null = null;
  //   if (direction & Axis.Horizontal) {
  //     direction = Axis.Vertical;
  //     mappedIncrement = columns       [position.x].repeat(2).slice(position.y);
  //     mappedDecrement = columnsReverse[position.x].repeat(2).slice(columns.length - 1 - position.y);
  //   } else {
  //     direction = Axis.Horizontal;
  //     mappedIncrement = rows       [position.y].repeat(2).slice(position.x);
  //     mappedDecrement = rowsReverse[position.y].repeat(2).slice(rows.length - 1 - position.x);
  //   }

  //   let incrementAmount = mappedIncrement.toLowerCase().indexOf(char,1);
  //   let decrementAmount = mappedDecrement.toLowerCase().indexOf(char,1);

  //   if (decrementAmount < incrementAmount) {
  //     if (direction & Axis.Horizontal) {
  //       direction  = Direction.Left;
  //       position.x = (position.x - decrementAmount + columns.length) % columns.length
  //     } else {
  //       direction  = Direction.Up;
  //       position.y = (position.y - decrementAmount + rows   .length) % rows   .length
  //     }
  //   } else {
  //     if (direction & Axis.Horizontal) {
  //       direction  = Direction.Right;
  //       position.x = (position.x + incrementAmount) % columns.length
  //     } else {
  //       direction  = Direction.Down;
  //       position.y = (position.y + incrementAmount) % rows   .length
  //     }
  //   }
  // }

  // let outputPlain   = '';
  // let outputNumbers = '';
  // let outputSpecial = '';
  // let outputBoth    = '';

  // // Start the encoding itself
  // for(let i = 0; i < context.length; i++) {
  //   const char = context.charAt(i);

  //   let mappedIncrement: string|null = null;
  //   let mappedDecrement: string|null = null;
  //   if (direction & Axis.Horizontal) {
  //     direction = Axis.Vertical;
  //     mappedIncrement = columns       [position.x].repeat(3).slice(position.y);
  //     mappedDecrement = columnsReverse[position.x].repeat(3).slice(columns.length - 1 - position.y);
  //   } else {
  //     direction = Axis.Horizontal;
  //     mappedIncrement = rows       [position.y].repeat(3).slice(position.x);
  //     mappedDecrement = rowsReverse[position.y].repeat(3).slice(rows.length - 1 - position.x);
  //   }

  //   let incrementAmount = mappedIncrement.toLowerCase().indexOf(char,1);
  //   let decrementAmount = mappedDecrement.toLowerCase().indexOf(char,1);
  //   if (decrementAmount < incrementAmount) {

  //     outputPlain   += mappedDecrement.slice(decrementAmount + 1, decrementAmount + 3);
  //     outputNumbers += mappedDecrement.slice(decrementAmount + 1, decrementAmount + 3);
  //     outputSpecial += mappedDecrement.slice(decrementAmount + 1, decrementAmount + 3);
  //     outputBoth    += mappedDecrement.slice(decrementAmount + 1, decrementAmount + 3);
  //     decrementAmount += 2;

  //     if (direction & Axis.Horizontal) {
  //       // Left
  //       direction  = Direction.Left;
  //       position.x = (position.x - decrementAmount + columns.length) % columns.length;
  //     } else {
  //       // Up
  //       direction  = Direction.Up;
  //       position.y = (position.y - decrementAmount + rows   .length) % rows   .length;
  //     }

  //     outputNumbers += square[0][position.x + 1];
  //     outputSpecial += square[position.y + 1][0];
  //     outputBoth    += square[0][position.x + 1];
  //     outputBoth    += square[position.y + 1][0];

  //   } else {

  //     outputPlain   += mappedIncrement.slice(incrementAmount + 1, incrementAmount + 3);
  //     outputNumbers += mappedIncrement.slice(incrementAmount + 1, incrementAmount + 3);
  //     outputSpecial += mappedIncrement.slice(incrementAmount + 1, incrementAmount + 3);
  //     outputBoth    += mappedIncrement.slice(incrementAmount + 1, incrementAmount + 3);
  //     incrementAmount += 2;

  //     if (direction & Axis.Horizontal) {
  //       // Right
  //       direction  = Direction.Right;
  //       position.x = (position.x - incrementAmount + columns.length) % columns.length;
  //     } else {
  //       // Down
  //       direction  = Direction.Down;
  //       position.y = (position.x - incrementAmount + rows   .length) % rows   .length;
  //     }

  //     outputNumbers += square[square.length-1][position.x + 1];
  //     outputSpecial += square[position.y + 1][square[0].length-1];
  //     outputBoth    += square[square.length-1][position.x + 1];
  //     outputBoth    += square[position.y + 1][square[0].length-1];

  //   }
  // }

  // return outputBoth;
}
