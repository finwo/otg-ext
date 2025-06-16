const secret = "supers3cret";
const { hex_sha256 } = require('@finwo/digest-sha256');

// Generates random numbers between 0-255
function *prng(seed: string): Generator<number> {
  while(true) {
    seed = hex_sha256(seed);
    for(let i=0 ; i < 32 ; i++) {
      const j = i*2;
      yield parseInt(seed.slice(j, j+2), 16);
    }
  }
}

(async () => {

  const display = document.createElement('PRE');

  const numbers = "0123456789";
  const special = "!@#$%^&*()";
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

  display.innerText = rows
    .map(row => row.join(' '))
    .join('\n');

  document.body.appendChild(display);
})();
