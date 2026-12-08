export const gameAsset=(path:string)=>`${import.meta.env.BASE_URL}game/${path}`;
export const heroImage=(slug:string)=>gameAsset(`heroes/hero-${slug}-idle.webp`);
export const heroThumb=(slug:string)=>gameAsset(`thumbs/hero-${slug}-thumbnail.webp`);

export const gameIcon=(slug:string)=>gameAsset(`icons/icon-${slug}.webp`);
