export const defaults={fg:"#000000",bg:"#ffffff",size:16,weight:400};
export const presets={
  ink:{...defaults},
  edge:{...defaults,fg:"#007eb7"},
  large:{...defaults,fg:"#0099ff",size:24},
  bold:{...defaults,fg:"#777777",size:19,weight:700}
};
export function rgb(hex){
  if(!/^#[0-9a-f]{6}$/i.test(hex))throw new RangeError("Opaque six-digit sRGB only");
  return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
}
export function luminance(hex){
  const channels=rgb(hex).map(c=>{
    const v=c/255;
    return v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4;
  });
  return .2126*channels[0]+.7152*channels[1]+.0722*channels[2];
}
export function contrast(fg,bg){
  const l1=luminance(fg),l2=luminance(bg);
  return (Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05);
}
export function proof(s){
  if(!Number.isInteger(s.size)||s.size<14||s.size>32||![400,700].includes(s.weight))
    throw new RangeError("Bounded typography only");
  const large=s.size>=24||(s.weight===700&&s.size*3>=56);
  const ratio=contrast(s.fg,s.bg),aa=large?3:4.5,aaa=large?4.5:7;
  return {ratio,large,aa,aaa,aaPass:ratio>=aa,aaaPass:ratio>=aaa,
    fgL:luminance(s.fg),bgL:luminance(s.bg)};
}
export const x=ratio=>20+(ratio-1)*360/20;
