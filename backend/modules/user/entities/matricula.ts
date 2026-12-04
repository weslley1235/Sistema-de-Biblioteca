import { randomInt } from 'node:crypto';

const possibleNumbers = '0123456789'.split('');
const possibleUpperCaseLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const possibleLowerCaseLetters = 'abcdefghijklmnopqrstuvwxyz'.split('');
const possibleSpecialCharacters = ['@', '#', '$', '!', '*', '&', '%', '?'];

const possibilities: string[][] = [
  possibleNumbers,
  possibleUpperCaseLetters,
  possibleLowerCaseLetters,
  possibleSpecialCharacters,
];

function randomCharacter(): string {
  const row = possibilities[randomInt(possibilities.length)];
  return row[randomInt(row.length)];
}

export function generateAdminMatricula(): string {
  const characters = Array.from({ length: 4 }, randomCharacter).join('');
  return `adm-${characters}`;
}
