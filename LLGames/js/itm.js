// itm.js — przedmioty: nazwa, ikona, akcje, dźwięk
// Ikony: itm/<id>.svg (128×128)
export const ITM = {
  garnek:  { nazwa: 'Garnek',   akcje: ['gotuj'],   dzwiek: 'pop',    zdanie: 'Bulgocze w garnku!' },
  lyzka:   { nazwa: 'Łyżka',    akcje: ['mieszaj'], dzwiek: 'tap',    zdanie: 'Mieszamy, mieszamy.' },
  talerz:  { nazwa: 'Talerz',   akcje: ['podaj'],   dzwiek: 'tap',    zdanie: 'Postawione na stole.' },
  ciasto:  { nazwa: 'Ciasto',   akcje: ['piecz'],   dzwiek: 'happy',  zdanie: 'Pachnie cynamonem!' },
  lody:    { nazwa: 'Lody',     akcje: ['zjedz'],   dzwiek: 'happy',  zdanie: 'Zimno i słodko!' },
  pilka:   { nazwa: 'Piłka',    akcje: ['kopnij'],  dzwiek: 'pop',    zdanie: 'Hop, hop, hop!' },
  konewka: { nazwa: 'Konewka',  akcje: ['podlej'],  dzwiek: 'splash', zdanie: 'Woda leci na kwiatki.' },
  kwiat:   { nazwa: 'Kwiat',    akcje: ['posadz'],  dzwiek: 'happy',  zdanie: 'Rośnie!' },
  ksiazka: { nazwa: 'Książka',  akcje: ['czytaj'],  dzwiek: 'tap',    zdanie: 'Dawno, dawno temu…' },
  miska:   { nazwa: 'Miska',    akcje: ['nakarm'],  dzwiek: 'tap',    zdanie: 'Pełna miseczka.' },
  piasek:  { nazwa: 'Piasek',   akcje: ['usyp'],    dzwiek: 'splash', zdanie: 'Sypie się między palcami.' },
  muszla:  { nazwa: 'Muszla',   akcje: ['posluchaj'], dzwiek: 'splash', zdanie: 'Słychać morze…' },
  wiadro:  { nazwa: 'Wiaderko', akcje: ['zbuduj'],  dzwiek: 'pop',    zdanie: 'Zamek z piasku!' },
  czapeczka: { nazwa: 'Czapeczka', akcje: ['zaloz'], dzwiek: 'take',  zdanie: 'Słońce nie straszne.' },
  okulary: { nazwa: 'Okulary',  akcje: ['zaloz'],   dzwiek: 'tap',    zdanie: 'Wszystko wyraźniej.' },
  buty:    { nazwa: 'Buty',     akcje: ['zaloz'],   dzwiek: 'step',   zdanie: 'Gotowe do biegu.' },
  poduszka: { nazwa: 'Poduszka', akcje: ['przytul'], dzwiek: 'happy', zdanie: 'Miękka jak chmurka.' },
  mydlo:   { nazwa: 'Mydło',    akcje: ['umyj'],    dzwiek: 'splash', zdanie: 'Banieczki!' },
  recznik: { nazwa: 'Ręcznik',  akcje: ['wytrzyj'], dzwiek: 'tap',    zdanie: 'Suche i ciepłe.' },
  jablko:  { nazwa: 'Jabłko',   akcje: ['zjedz'],   dzwiek: 'pop',    zdanie: 'Chrupiące!' },
};

export const ITM_LISTA = Object.keys(ITM);

export function itmIkona(id) {
  return `./itm/${id}.svg`;
}
