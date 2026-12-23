export const APP_ATTRIBUTION = 'Gökradar Ar-Ge';
export const CREATOR = 'Emirhan Ayyıldız';

export function isCreatorQuestion(text: string): boolean {
  const normalized = text.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').trim();
  return /^(?:seni|code\s*pilot(?:['’]?i)?|bu (?:uygulamayi|yapay zekayi))\s+kim\s+(?:yapti|gelistirdi|olusturdu)\s*[?!.]*$/.test(normalized)
    || /^(?:kim (?:yapti|gelistirdi) seni|gelistiricin kim|yaraticin kim)\s*[?!.]*$/.test(normalized);
}