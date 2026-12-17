import { addDoc, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { UpdatTeacherSessionsPaginated } from "../context/slices/generalinfoSlice";
import { db } from "../firbase-config";
import { getFormattedTime, gettheactdate } from "./ActualDate";
import { SessionsTSCCollections } from "./FireBaseFuncs";

export function getOldestObject(list) {
  return list.reduce((oldest, current) => {
    const oldestDateTime = new Date(
      `${oldest.CreationDate} ${oldest.CreationHour}`
    );
    const currentDateTime = new Date(
      `${current.CreationDate} ${current.CreationHour}`
    );
    return currentDateTime < oldestDateTime ? current : oldest;
  });
}

export async function AddSession(
  newextrasesion,
  OldList,
  dispatch,
  teacherid,
  sem
) {
  let list = [...OldList];

  if (list.length === 0) {
    let obj = {
      CreationDate: gettheactdate(),
      CreationHour: getFormattedTime(),
      createdAt: serverTimestamp(),
      updated: gettheactdate(),
      teacherid: teacherid,
      sem: sem,
      list: [newextrasesion],
    };

    let docRef = await addDoc(SessionsTSCCollections, obj);
    obj = { ...obj, id: docRef.id };
    list.push(obj);

    dispatch(UpdatTeacherSessionsPaginated(list));
    return list;
  } else {
    // get oldest doc
    let oldestItem = getOldestObject(list);

    const docSize = new TextEncoder().encode(JSON.stringify(oldestItem)).length;
    const trSize = new TextEncoder().encode(
      JSON.stringify(newextrasesion)
    ).length;
    const total = docSize + trSize;
    const max = 1048576 * 0.5;

    if (total < max) {
      oldestItem = {
        ...oldestItem,
        updated: gettheactdate(),
        list: oldestItem.list.concat(newextrasesion),
      };

      let docRef = doc(db, SessionsTSCCollections.path, oldestItem.id);
      await updateDoc(docRef, {
        list: oldestItem.list,
        updated: gettheactdate(),
      });

      // replace in local list
      list = list.map((e) => (e.id === oldestItem.id ? oldestItem : e));
      dispatch(UpdatTeacherSessionsPaginated(list));
      return list;
    } else {
      let obj = {
        CreationDate: gettheactdate(),
        CreationHour: getFormattedTime(),
        createdAt: serverTimestamp(),
        updated: gettheactdate(),
        teacherid: teacherid,
        sem: sem,
        list: [newextrasesion],
      };

      let docRef = await addDoc(SessionsTSCCollections, obj);
      obj = { ...obj, id: docRef.id };

      list.push(obj);
      dispatch(UpdatTeacherSessionsPaginated(list));
      return list;
    }
  }
}
