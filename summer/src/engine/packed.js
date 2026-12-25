// Browser-only streaming builder. Exporters keep full-precision authoring meshes.
// Attribute sizes are fixed per vertex and the index buffer grows with the vertex count.
function resizeBuffer(data,Type,count){
 const buffer=data.buffer
 if(buffer&&typeof buffer.transfer==='function'){
 return new Type(buffer.transfer(count*Type.BYTES_PER_ELEMENT))
 }
 const copy=new Type(count)
 if(data.length)copy.set(data.length>count?data.subarray(0,count):data)
 return copy
}
function growBatch(g,requested){
 const capacity=Math.max(96,Math.ceil(requested*1.375/16)*16)
 function grow(data,Type,n){
 return resizeBuffer(data,Type,n*capacity)
 }
 g.p=grow(g.p,Float32Array,3)
 g.n=grow(g.n,Int8Array,3)
 g.c=grow(g.c,Uint16Array,3)
 g.uv=grow(g.uv,Uint16Array,2)
 g.m=grow(g.m,Int8Array,1)
 g.i=grow(g.i,Uint32Array,g.indexStride||2)
 g.capacity=capacity
}
function packedFace(g,a,b,c,d,n,col,mat,uv){
 const index=g.vertices||0,size=index+(d?4:3)
 if(!g.capacity||size>g.capacity)growBatch(g,size)
 let off=g.elements||0
 g.i[off++]=index;g.i[off++]=index+1;g.i[off++]=index+2
 if(d){g.i[off++]=index;g.i[off++]=index+2;g.i[off++]=index+3}
 g.elements=off;g.vertices=size
 const x=round(n[0]*127),y=round(n[1]*127),z=round(n[2]*127)
 const red=round(col[0]*16383.75),green=round(col[1]*16383.75),blue=round(col[2]*16383.75)
 for(let i=index;i<size;i++){
 let j=i-index,p=j===0?a:j===1?b:j===2?c:d,k=i*3
 g.p[k]=p[0];g.p[k+1]=p[1];g.p[k+2]=p[2]
 g.n[k]=x;g.n[k+1]=y;g.n[k+2]=z
 g.c[k]=red;g.c[k+1]=green;g.c[k+2]=blue
 g.m[i]=mat
 g.uv[i*2]=uv?round(uv[2*j]*65535):j===1||j===2?65535:0
 g.uv[i*2+1]=uv?round(uv[2*j+1]*65535):j>=2?65535:0
 }
}
function unpackBatch(g){
 const geo=new T.BufferGeometry()
 for(const [name,k,n] of [['position','p',3],['normal','n',3],['tint','c',3],['uv','uv',2],['cell','m',1]]){
 const buf=resizeBuffer(g[k],g[k].constructor,g.vertices*n)
 geo.setAttribute(name,new T.BufferAttribute(buf,n,k==='n'||k==='uv'||k==='c'));g[k]=null
 }
 let ix
 if(g.vertices<65535){
 ix=new Uint16Array(g.i.subarray(0,g.elements))
 if(g.i.buffer.transfer)g.i.buffer.transfer(0)
 }else ix=resizeBuffer(g.i,Uint32Array,g.elements)
 geo.setIndex(new T.BufferAttribute(ix,1))
 g.i=null;geo.computeBoundingSphere()
 return geo
}

