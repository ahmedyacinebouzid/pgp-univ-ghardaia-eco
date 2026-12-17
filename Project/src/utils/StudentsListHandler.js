import { addDoc, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "../firbase-config";
import { ClassesCollection } from "./FireBaseFuncs";

export async function getOldestObject(list) {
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

export async function AddStudent(grade, speciality, newstudent, OldList) {
  if (OldList.length == 0) {
    //---- create an object
    let obj = {
      grade: grade,
      speciality: speciality,
      createdAt: serverTimestamp(),
      list: [newstudent],
    };
    //--- add to db
    let docRef = await addDoc(ClassesCollection, obj);
    obj = { ...obj, id: docRef.id };
    ///--- add to context
    let list = OldList;
    list = list.concat(obj);
  } else {
    //----we have docs
    //---we take the oldest
    let list = OldList;
    let oldestItem = await getOldestObject(list);
    //--- check list
    const docSize = new TextEncoder().encode(JSON.stringify(oldestItem)).length;
    const trSize = new TextEncoder().encode(JSON.stringify(newstudent)).length;
    let total = docSize + trSize;
    let max = 1048576 * 0.5;
    if (total < max) {
      console.log("less");
      //--- we can add
      oldestItem = {
        ...oldestItem,
        list: oldestItem.list.concat(newstudent),
      };
      //-----  update db
      let docRef = doc(db, ClassesCollection.id, oldestItem.id);
      await updateDoc(docRef, {
        list: oldestItem.list,
      });
      //--- update context
      let list = OldList;
      list = list.filter((e) => e.id != oldestItem.id);
      list = list.concat(oldestItem);
    } else {
      //---create new doc
      let obj = {
        grade: grade,
        speciality: speciality,
        createdAt: serverTimestamp(), // <- this adds the timestamp
        list: [newstudent],
      };
      //--- add to db
      let docRef = await addDoc(ClassesCollection, obj);
      obj = { ...obj, id: docRef.id };
      ///--- add to context
      let list = OldList;
      list = list.concat(obj);
    }
  }
}
