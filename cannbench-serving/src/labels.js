// Positions are in Chart.js logical pixels. Keep placement independent of device pixel ratio.
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
const side=(a,b,p)=>(b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x)
function crosses(a,b,c,d){
  return side(a,b,c)*side(a,b,d)<0 && side(c,d,a)*side(c,d,b)<0
}
function hits(box,a,b,pad=0){
  const l=box.x-pad,r=box.x+box.width+pad,t=box.y-pad,bottom=box.y+box.height+pad
  if(Math.max(a.x,b.x)<l||Math.min(a.x,b.x)>r||Math.max(a.y,b.y)<t||Math.min(a.y,b.y)>bottom) return false
  // Bounding boxes intersect. A segment can still miss the box at one of its corners.
  const dx=b.x-a.x,dy=b.y-a.y
  const distance=dx*((t+bottom)/2-a.y)-dy*((l+r)/2-a.x)
  return 2*Math.abs(distance)<=Math.abs(dx)*(bottom-t)+Math.abs(dy)*(r-l)
}
function connect(box,anchor){
  const end={x:clamp(anchor.x,box.x,box.x+box.width),y:clamp(anchor.y,box.y,box.y+box.height)}
  return {...box,anchor,end,distance:Math.hypot(anchor.x-end.x,anchor.y-end.y)}
}
function overlaps(a,b){
  const gap=4
  return a.x<b.x+b.width+gap && b.x<a.x+a.width+gap && a.y<b.y+b.height+gap && b.y<a.y+a.height+gap
}

// Last resort for densely packed small plots. Prefer the side opposite the point cluster.
function stack(items,area){
  const boxes=[]
  const {left,right,top,bottom}=area
  const order=items.map((item,i)=>({i,...item,anchor:item.points.at(-1)})).sort((a,b)=>a.anchor.y-b.anchor.y)
  const onLeft=order.reduce((sum,i)=>sum+i.anchor.x,0)/order.length>(left+right)/2
  const gap=4
  let y=top,offset=0,column=0
  for(const {width,height,anchor,i} of order){
    if(y+height>bottom){offset+=column+gap;column=0;y=top}
    const x=onLeft?left+offset:right-offset-width
    boxes[i]=connect({x,y,width,height},anchor)
    y+=height+gap
    column=Math.max(width,column)
  }
  return boxes
}

export function layoutLabels(items,area){
  const {left,right,top,bottom}=area
  const boxes=[]
  const placed=[]
  const segments=items.flatMap(({points,path=points},i)=>path.slice(1).map((b,j)=>({a:path[j],b,i})))
  // Long names have fewer unobstructed positions. Reserve those before placing the short names.
  const order=items.map((item,i)=>({...item,i})).sort((a,b)=>b.width-a.width)
  for(const {i,points,width,height} of order){
    let best=null,score=Infinity
    function tryAt(anchor,x,y){
      const box={x:clamp(x,left,right-width),y:clamp(y,top,bottom-height),width,height}
      if(placed.some(b=>overlaps(box,b))) return
      const candidate=connect(box,anchor)
      const {end,distance}=candidate
      if(distance<9 || distance>=score) return
      let cost=distance
      for(const b of placed){
        if(hits(b,anchor,end,2) || hits(box,b.anchor,b.end,2)) cost+=220
        if(crosses(anchor,end,b.anchor,b.end)) cost+=80
      }
      for(const {a,b,i:index} of segments){
        if(hits(box,a,b,4)) cost+=180
        if(index!==i && crosses(anchor,end,a,b)) cost+=75
        if(cost>=score) return
      }
      for(const item of items){
        if(item.points.some(p=>hits(box,p,p,7))) cost+=400
      }
      // Prefer callouts that sit above or below their own point, away from the plot frame.
      cost+=Math.abs((box.x+width/2)-anchor.x)*0.041
      if(box.y>anchor.y) cost+=1
      if(box.x===left||box.x+width===right) cost+=2
      if(cost<score){score=cost;best=candidate}
    }
    for(const gap of [14,28,48,74,108]){
      for(const p of points){
        for(const alignment of [0.5,0.12,0.88]){
          const x=p.x-width*alignment
          tryAt(p,x,p.y-height-gap)
          tryAt(p,x,p.y+gap)
        }
        for(const y of [p.y-height/2,p.y-height-7,p.y+7]){
          tryAt(p,p.x+gap,y)
          tryAt(p,p.x-width-gap,y)
        }
      }
      if(score<gap+8) break
    }
    if(!best || score>=175){
      for(let y=top;y<=bottom-height;y+=8){
        for(let x=left;x<=right-width;x+=12){
          const nearest=points.reduce((a,b)=>Math.hypot(a.x-x-width/2,a.y-y-height/2)<Math.hypot(b.x-x-width/2,b.y-y-height/2)?a:b)
          tryAt(nearest,x,y)
        }
      }
    }
    if(!best) return stack(items,area)
    boxes[i]=best
    placed.push(best)
  }
  return boxes
}
