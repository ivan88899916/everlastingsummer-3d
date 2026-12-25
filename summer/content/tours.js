// No DOM or renderer dependencies. Only the selected tour can change the map.
export function startTour(tour, {places, addItem}) {
  if (!tour) return null
  const map = new Map(places.map((p,i) => [p.name,i]))
  for (const {name,x,z,yaw,pitch} of tour.locations) {
    if (map.has(name)) throw Error('Duplicate location '+name)
    map.set(name, places.length)
    places.push({name,x,z,yaw,pitch,layer:0,group:tour.title,ref:''})
  }
  const steps = tour.steps.map(({place,message}) => {
    const id = map.get(place)
    if (id === undefined || places[id].layer !== 0) throw Error('Unknown camp location '+place)
    return {id, place, message}
  })
  tour.items.forEach(addItem)
  let index = 0
  return {
    get target() { return steps[index]?.id },
    get label() {
      return index === steps.length ? tour.title+' · Готово' :
        tour.title+' · '+(index+1)+'/'+steps.length+' → '+steps[index].place
    },
    visit(x,z,layer) {
      if (layer !== 0 || index === steps.length) return
      const p = places[steps[index].id]
      if (Math.hypot(p.x-x,p.z-z) <= 1.6) return steps[index++].message
    }
  }
}
