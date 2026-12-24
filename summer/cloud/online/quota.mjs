// A socket upgrade or an HTTP request costs one unit. Cloudflare counts
// twenty inbound WebSocket messages as one request. Keep integer ticks.
export const DAY=86400000
export const LIMIT=100000
export const BUDGET=95000

export function policy(used){
 if(used>=BUDGET)return {interval:0,mode:'pause'}
 if(used>=90000)return {interval:1200,mode:'minimum'}
 if(used>=75000)return {interval:650,mode:'low'}
 if(used>=50000)return {interval:400,mode:'eco'}
 return {interval:250,mode:'normal'}
}

export class DailyBudget {
 constructor(kv,now){
  this.kv=kv
  this.record=kv.get('usage-v1')
  this.roll(now)
 }
 roll(now){
  const day=Math.floor(now/DAY)
  if(this.record?.day===day)return
  this.record={day,started:now,requests:0,messages:0}
 }
 get used(){return this.record.requests+Math.ceil(this.record.messages/20)}
 get paused(){return this.used>=BUDGET}
 count(now,http=false){
  this.roll(now)
  this.record[http?'requests':'messages']++
 }
 save(){this.kv.put('usage-v1',this.record)}
 info(now){
  this.roll(now)
  const {day,started,requests,messages}=this.record
  const used=this.used
  return {now,resetAt:(day+1)*DAY,started,requests,messages,used,limit:LIMIT,budget:BUDGET,
   remaining:Math.max(0,BUDGET-used),...policy(used)}
 }
}
