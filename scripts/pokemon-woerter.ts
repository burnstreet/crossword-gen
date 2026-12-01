// Derives words/pokemon.txt (Pokémon names) and words/pokemon-attacken.txt (names and moves) from the German names in
// PokéAPI (see words/QUELLE.md). Separators and apostrophes are dropped, ß becomes SS, other accents are stripped.
//   ts-node scripts/pokemon-woerter.ts
import { writeFileSync } from "node:fs";
import { normalisiere } from "../src/wortliste";

const BASIS =
  "https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/";
const DEUTSCH = "6";

async function deutscheNamen(datei: string): Promise<string[]> {
  const antwort = await fetch(BASIS + datei);
  if (!antwort.ok) throw new Error(`${datei}: HTTP ${antwort.status}`);
  return (await antwort.text())
    .split(/\r?\n/)
    .map((zeile) => zeile.split(","))
    .filter((spalten) => spalten[1] === DEUTSCH && spalten[2])
    .map((spalten) => spalten[2]);
}

function alsWort(name: string): string {
  return name
    .replace(/ß/g, "ss")
    .replace(/[äöüÄÖÜ]/g, (b) => `\u0001${b}`)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\u0001(.)/g, "$1")
    .replace(/[^A-Za-zÄÖÜäöü]/g, "");
}

async function main() {
  const pokemon = normalisiere(
    (await deutscheNamen("pokemon_species_names.csv")).map(alsWort)
  ).sort();
  const attacken = normalisiere(
    (await deutscheNamen("move_names.csv")).map(alsWort)
  );
  const beide = [...new Set([...pokemon, ...attacken])].sort();
  writeFileSync("words/pokemon.txt", pokemon.join("\n") + "\n");
  writeFileSync("words/pokemon-attacken.txt", beide.join("\n") + "\n");
  console.log(`Pokémon: ${pokemon.length}, mit Attacken: ${beide.length}`);
}

main();
