// Official banner order verified against the shop's /aktsii/ page.
const IMAGES={tenderness:'IMG_3252.jpeg','classic-top':'IMG_3250.jpeg','any-roll':'IMG_3254.jpeg',dakota:'IMG_3311.jpeg'};
export function OfficialPromoImage({id,alt}:{id:keyof typeof IMAGES;alt:string}){
 return <img src={`./promo-image.php?id=${id}`} alt={alt} loading="lazy" onError={e=>{const image=e.currentTarget;if(image.dataset.officialFallback)return;image.dataset.officialFallback='1';image.src=`https://i1.wp.com/mega-sushi-73.ru/wp-content/uploads/2026/11/${IMAGES[id]}`;}}/>;
}
