import { hex_sha256 } from '@finwo/digest-sha256';

// Generates random numbers between 0-255
export function *prng(seed: string): Generator<number> {
  while(true) {
    seed = hex_sha256(seed);
    for(let i=0 ; i < 32 ; i++) {
      const j = i*2;
      yield parseInt(seed.slice(j, j+2), 16);
    }
  }
}
