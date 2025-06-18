import { prng } from "./random";

export function generateSquare(secret: string): string[][] {
  const numbers = "0123456789";
  const special = "!@#$%^&*()._-";
  const alphabet = "abcdefghijklmnopqrstuvwxyz";

  const alphadict = alphabet + alphabet.toUpperCase();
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

    return alphadict[ ((y-1)+(x-1)) % alphadict.length ];
  }));

  // Shuffle square
  let rfn = prng(secret);

  // TODO: more permutations

  // Shuffle square to insert entropy
  for(let round = 0; round < 10; round++) {

    // Shuffle rows
    for(let i=1; i < (size-1); i++) {
      let j = 0;
      while(j == 0 || j >= (size-1)) j = rfn.next().value;
      for(let x=0; x < size; x++) {
        let tmp    = rows[i][x];
        rows[i][x] = rows[j][x];
        rows[j][x] = tmp;
      }
    }

    // Shuffle columns
    for(let i=1; i < (size-1); i++) {
      let j = 0;
      while(j == 0 || j >= (size-1)) j = rfn.next().value;
      for(let y=0; y < size; y++) {
        let tmp    = rows[y][i];
        rows[y][i] = rows[y][j];
        rows[y][j] = tmp;
      }
    }
  }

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

export function generatePassword(context: string, secret: string): string|false {
  if (!context) return false;
  if (!secret) return false;

  const square = generateSquare(secret);

  // Build special character mapping
  const specials    = square.slice(1,square.length-1).map(row => row[0]);
  const _dot        = square[specials.indexOf('.')+1][1];
  const _dash       = square[specials.indexOf('-')+1][1];
  const _underscore = square[specials.indexOf('_')+1][1];

  // Prep context, replacing special characters & removing www. for consistency
  const tokens = context.split('.');
  if (tokens[0] === 'www') tokens.shift();
  context = tokens
    .join(_dot)
    .split('-').join(_dash)
    .split('_').join(_underscore)
    ;

  // Excludes special characters
  const rows = square
    .slice(1,square.length-1)
    .map(row => row.slice(1,row.length-1).join(''))
    ;
  const columns = square
    .map((row,y) => row.map((_,x) => square[x][y]))
    .slice(1, square.length-1)
    .map(column => column.slice(1,column.length-1).join(''))
    ;

  const rowsReverse    = rows   .map(row    => row   .split('').reverse().join(''));
  const columnsReverse = columns.map(column => column.split('').reverse().join(''));

  // Find path starting position
  let direction: Axis|Direction = Axis.Horizontal;
  let position  = {
    x: rows[0].toLowerCase().indexOf(context.toLowerCase().charAt(0)),
    y: 0
  };

  // Follow path to get encoder starting position
  for(let i = 1; i < context.length; i++) {
    const char = context.charAt(i);

    let mappedIncrement: string|null = null;
    let mappedDecrement: string|null = null;
    if (direction & Axis.Horizontal) {
      direction = Axis.Vertical;
      mappedIncrement = columns       [position.x].repeat(2).slice(position.y);
      mappedDecrement = columnsReverse[position.x].repeat(2).slice(columns.length - 1 - position.y);
    } else {
      direction = Axis.Horizontal;
      mappedIncrement = rows       [position.y].repeat(2).slice(position.x);
      mappedDecrement = rowsReverse[position.y].repeat(2).slice(rows.length - 1 - position.x);
    }

    let incrementAmount = mappedIncrement.toLowerCase().indexOf(char,1);
    let decrementAmount = mappedDecrement.toLowerCase().indexOf(char,1);

    if (decrementAmount < incrementAmount) {
      if (direction & Axis.Horizontal) {
        direction  = Direction.Left;
        position.x = (position.x - decrementAmount + columns.length) % columns.length
      } else {
        direction  = Direction.Up;
        position.y = (position.y - decrementAmount + rows   .length) % rows   .length
      }
    } else {
      if (direction & Axis.Horizontal) {
        direction  = Direction.Right;
        position.x = (position.x + incrementAmount) % columns.length
      } else {
        direction  = Direction.Down;
        position.y = (position.y + incrementAmount) % rows   .length
      }
    }
  }

  let outputPlain   = '';
  let outputNumbers = '';
  let outputSpecial = '';
  let outputBoth    = '';

  // Start the encoding itself
  for(let i = 0; i < context.length; i++) {
    const char = context.charAt(i);

    let mappedIncrement: string|null = null;
    let mappedDecrement: string|null = null;
    if (direction & Axis.Horizontal) {
      direction = Axis.Vertical;
      mappedIncrement = columns       [position.x].repeat(3).slice(position.y);
      mappedDecrement = columnsReverse[position.x].repeat(3).slice(columns.length - 1 - position.y);
    } else {
      direction = Axis.Horizontal;
      mappedIncrement = rows       [position.y].repeat(3).slice(position.x);
      mappedDecrement = rowsReverse[position.y].repeat(3).slice(rows.length - 1 - position.x);
    }

    let incrementAmount = mappedIncrement.toLowerCase().indexOf(char,1);
    let decrementAmount = mappedDecrement.toLowerCase().indexOf(char,1);
    if (decrementAmount < incrementAmount) {

      outputPlain   += mappedDecrement.slice(decrementAmount + 1, decrementAmount + 3);
      outputNumbers += mappedDecrement.slice(decrementAmount + 1, decrementAmount + 3);
      outputSpecial += mappedDecrement.slice(decrementAmount + 1, decrementAmount + 3);
      outputBoth    += mappedDecrement.slice(decrementAmount + 1, decrementAmount + 3);
      decrementAmount += 2;

      if (direction & Axis.Horizontal) {
        // Left
        direction  = Direction.Left;
        position.x = (position.x - decrementAmount + columns.length) % columns.length;
      } else {
        // Up
        direction  = Direction.Up;
        position.y = (position.y - decrementAmount + rows   .length) % rows   .length;
      }

      outputNumbers += square[0][position.x + 1];
      outputSpecial += square[position.y + 1][0];
      outputBoth    += square[0][position.x + 1];
      outputBoth    += square[position.y + 1][0];

    } else {

      outputPlain   += mappedIncrement.slice(incrementAmount + 1, incrementAmount + 3);
      outputNumbers += mappedIncrement.slice(incrementAmount + 1, incrementAmount + 3);
      outputSpecial += mappedIncrement.slice(incrementAmount + 1, incrementAmount + 3);
      outputBoth    += mappedIncrement.slice(incrementAmount + 1, incrementAmount + 3);
      incrementAmount += 2;

      if (direction & Axis.Horizontal) {
        // Right
        direction  = Direction.Right;
        position.x = (position.x - incrementAmount + columns.length) % columns.length;
      } else {
        // Down
        direction  = Direction.Down;
        position.y = (position.x - incrementAmount + rows   .length) % rows   .length;
      }

      outputNumbers += square[square.length-1][position.x + 1];
      outputSpecial += square[position.y + 1][square[0].length-1];
      outputBoth    += square[square.length-1][position.x + 1];
      outputBoth    += square[position.y + 1][square[0].length-1];

    }
  }

  return outputBoth;
}
