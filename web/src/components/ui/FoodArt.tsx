// Category illustrations only. Never use photos to infer catalogue facts.
const art = [/\bdosa\b/i,/\bbiryani\b/i,/paneer butter masala/i,/brownie/i,/noodles/i,/gulab jamun/i,/salad|sprouts/i,/samosa/i,/paratha/i];
export function FoodArt({name}:{name:string}) {
  const index = art.findIndex(rule=>rule.test(name));
  if(index<0) return null;
  return <div className="food-art" aria-hidden="true" style={{backgroundPosition:(index%3)*50+'% '+Math.floor(index/3)*50+'%'}} />;
}
