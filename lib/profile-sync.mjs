// Each question has a deterministic ID. Replaying an interrupted save, or
// merging the same guest history twice, must never double-count a choice.
export function applyChanges(initial, changes) {
  const answers=new Map(initial.map(row=>[row.question.id,row]));
  for(const change of changes){
    if(change.type==="add"){
      for(const row of change.rows){
        if(!answers.has(row.question.id)) answers.set(row.question.id,row);
      }
    }else if(change.type==="undo"){
      const current=answers.get(change.id);
      if(current?.choice===change.choice)answers.delete(change.id);
    }else if(change.type==="reset"){
      // Only remove the answers the user actually saw when confirming.
      for(const id of change.ids)answers.delete(id);
    }else throw new Error("Unknown change");
  }
  return [...answers.values()];
}
export function validChanges(list){
  const trip=t=>t&&typeof t.destination==="string"&&typeof t.destination_id==="string"&&
    typeof t.country==="string"&&typeof t.local_cost==="string"&&
    Number.isInteger(t.month)&&t.month>0&&t.month<=12&&
    [t.usable_days,t.annual_leave_days,t.return_airfare_gbp,t.flight_duration_hours].every(Number.isFinite);
  const id=x=>typeof x==="string"&&x.length>0&&x.length<150;
  const choice=c=>["a","b","neither","tie","skip"].includes(c);
  return Array.isArray(list)&&list.length>0&&list.length<=2000&&list.every(op=>{
    if(op?.type==="undo")return id(op.id)&&choice(op.choice);
    if(op?.type==="reset")return Array.isArray(op.ids)&&op.ids.length<=1000&&op.ids.every(id);
    return op?.type==="add"&&Array.isArray(op.rows)&&op.rows.length<=1000&&op.rows.every(row=>{
      const q=row?.question;
      return id(q?.id)&&choice(row.choice)&&trip(q.a)&&(!q.b||trip(q.b))&&Number.isFinite(q.scale);
    });
  });
}
