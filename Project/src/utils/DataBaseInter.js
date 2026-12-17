import {
  addDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  startAfter,
  where,
} from "firebase/firestore";
import { authh, db } from "../firbase-config";

import { signInWithEmailAndPassword } from "firebase/auth";
import { gettheactdate } from "./ActualDate";
import {
  LessonsCollection,
  LevelsAndGrpsCollection,
  LoginsCollection,
  SchedulesCollections,
  SessionsCollections,
  SubjectsCollection,
  TeachersCollection,
  collectionReviews,
  collectionUsers,
  ClassesCollection,
  ExtraSessionsListCollection,
  ExamsChunksCollection,
  SchedsChunksCollection,
  StudentsListsCollection,
  RattarpageChunksCollection,
  SessionsTSCCollections,
  TeacehrsListCollection
} from "./FireBaseFuncs"; // Import collectionUsers once
import { Loggedin, auth, getDataUser, storeDataUser } from "./utils";
import { formatDate } from "./Informations";

export function DocObject(doc) {
  return { id: doc.id, ...doc.data() };
}
export let AddAndUpdateList = async (collection, newObj) => {
  let newDoc = await addDoc(collection, newObj);
  newObj = DocObject(await getDoc(newDoc));
  return newObj;
};
function storeDataForUser(acc, uid, type) {
  console.log(acc);
  console.log(uid);
  console.log(type);
  storeDataUser(acc, uid, type);

  auth("Found");
  Loggedin("LoggedIn");
}

function isValidEmail(email) {
  return /\S+@\S+\.\S+/.test(email);
}

export let hadelSubmit = async (inputUser, inputPassword) => {
  try {
    // 1. Format email
    let email = isValidEmail(inputUser) ? inputUser : `${inputUser}@gmail.com`;

    const regex = /^[0-9]{4}.*@gmail\.com$/;    
    console.log(regex.test(email))
    if (regex.test(email)) {
      email = "p" + email;
      console.log("Valid numeric Gmail");
    }
    console.log(email);
    console.log(inputPassword);

    // 2. Sign in with Firebase Auth
    const userCredential = await signInWithEmailAndPassword(
      authh,
      email,
      inputPassword
    );

    const uid = userCredential.user.uid;

    // 3. Try to get student doc by UID directly
    const studentDocRef = doc(collectionUsers, uid);
    const studentSnap = await getDoc(studentDocRef);

    if (studentSnap.exists()) {
      const student = studentSnap.data();

      if (student.status === "active") {
        storeDataForUser(studentSnap.id, uid, "student");
        return {
          found: true,
          id: studentSnap.id,
          uid: uid,
          status: student.status,
          typee: "S",
        };
      } else {
        return { found: false, error: "Student account inactive" };
      }
    }

    // 4. Try to get teacher doc by UID directly
    const teacherDocRef = doc(TeachersCollection, uid);
    const teacherSnap = await getDoc(teacherDocRef);

    if (teacherSnap.exists()) {
      const teacher = teacherSnap.data();

      if (teacher.status === "active") {
        storeDataForUser(teacherSnap.id, uid, "teacher");
        return {
          found: true,
          id: teacherSnap.id,
          uid: uid,

          status: teacher.status,
          typee: "T",
        };
      } else {
        return { found: false, error: "Teacher account inactive" };
      }
    }

    return { found: false, error: "User profile not found in database" };
  } catch (error) {
    console.error("Error in hadelSubmit:", error);
    return { found: false, error: error.message };
  }
};

export let GetTheUser = async () => {
  let list = [];
  let q = query(
    collectionUsers,
    where("username", "==", getDataUser().name) // Assuming getDataUser is a function
  );
  try {
    let querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      querySnapshot.forEach((doc) => {
        if (doc.data().password == getDataUser().password)
          list.push(DocObject(doc)); // Use push to add elements to the array
      });
    }
    console.log(list);
    return list[0];
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};

export let GetTheUserById = async (id) => {
  const docRef = doc(db, collectionUsers.id, id);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return DocObject(docSnap);
  } else {
    console.log("No such document!");
    return undefined;
  }
};

export const GetTheUserByUID = async (uid) => {
  try {
    const studentDocRef = doc(collectionUsers, uid);
    const studentSnap = await getDoc(studentDocRef);

    if (studentSnap.exists()) {
      return DocObject(studentSnap); // You already have the doc
    } else {
      console.log("No such student document!");
      return undefined;
    }
  } catch (error) {
    console.error("Error fetching user by UID:", error);
    return undefined;
  }
};
export const GetTheTeacherByUID = async (uid) => {
  try {
    const studentDocRef = doc(TeachersCollection, uid);
    const studentSnap = await getDoc(studentDocRef);

    if (studentSnap.exists()) {
      return DocObject(studentSnap); // You already have the doc
    } else {
      console.log("No such student document!");
      return undefined;
    }
  } catch (error) {
    console.error("Error fetching user by UID:", error);
    return undefined;
  }
};
export let GetTheUserReview = async () => {
  let list = [];
  let q = query(collectionReviews, where("owner", "==", getDataUser().id));
  try {
    let querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      querySnapshot.forEach((doc) => {
        list.push(DocObject(doc));
      });
    }
    return list[0];
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};

//---admin part

export let GetTheUsers = async () => {
  let list = [];
  let q = query(collectionUsers);
  try {
    let querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      querySnapshot.forEach((doc) => {
        list.push(DocObject(doc)); // Use push to add elements to the array
      });
    }
    return list;
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};

export let GetAllTheStudents = async () => {
  let list = [];
  let q = query(collectionUsers);
  try {
    let querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      querySnapshot.forEach((doc) => {
        list.push(DocObject(doc)); // Use push to add elements to the array
      });
    }
    return list;
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};

export let GetStudentsPaginated = async (OldList) => {
  let q;

  if (OldList.length > 0) {
    const lastDoc = OldList[OldList.length - 1]?._ref; // assuming DocObject stores original doc.ref in _ref
    q = query(collectionUsers, startAfter(lastDoc), limit(5));
  } else {
    q = query(collectionUsers, limit(3));
  }

  try {
    const snapshot = await getDocs(q);
    const newKids = snapshot.docs.map((doc) => {
      const obj = DocObject(doc);
      obj._ref = doc; // save doc for pagination
      return obj;
    });

    return [...OldList, ...newKids]; // merged list
  } catch (error) {
    console.error("Error getting kids:", error);
    return OldList; // fallback to current list
  }
};
export let GetTeachersPaginated = async (OldList) => {
  let q;

  if (OldList.length > 0) {
    const lastDoc = OldList[OldList.length - 1]?._ref; // assuming DocObject stores original doc.ref in _ref
    q = query(TeachersCollection, startAfter(lastDoc), limit(5));
  } else {
    q = query(TeachersCollection, limit(3));
  }

  try {
    const snapshot = await getDocs(q);
    const newKids = snapshot.docs.map((doc) => {
      const obj = DocObject(doc);
      obj._ref = doc; // save doc for pagination
      return obj;
    });

    return [...OldList, ...newKids]; // merged list
  } catch (error) {
    console.error("Error getting kids:", error);
    return OldList; // fallback to current list
  }
};
export let GetAllTheSubjects = async () => {
  let list = [];
  let q = query(SubjectsCollection);
  try {
    let querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      querySnapshot.forEach((doc) => {
        list.push(DocObject(doc)); // Use push to add elements to the array
      });
    }
    return list;
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};
export let GetAllTheSchedules = async (CurrentSem) => {
  let list = [];
  const q = query(SchedulesCollections, where("sem", "==", CurrentSem));

  try {
    let querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      querySnapshot.forEach((doc) => {
        list.push(DocObject(doc)); // Use push to add elements to the array
      });
    }
    return list;
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};
export let GetAllTheSchedulesChunks = async (CurrentSem) => {
  let list = [];
  const q = query(SchedsChunksCollection, where("sem", "==", CurrentSem));

  try {
    let querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      querySnapshot.forEach((doc) => {
        list.push(DocObject(doc)); // Use push to add elements to the array
      });
    }
    return list;
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};
export let GetAllTheSchedulesForExams = async (CurrentSem) => {
  let list = [];
  const q = query(ExamsChunksCollection, where("sem", "==", CurrentSem));

  try {
    let querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      querySnapshot.forEach((doc) => {
        list.push(DocObject(doc)); // Use push to add elements to the array
      });
    }
    return list;
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};
export let GetAllRattExams = async (CurrentSem) => {
  let list = [];
  const q = query(RattarpageChunksCollection, where("sem", "==", CurrentSem));

  try {
    let querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      querySnapshot.forEach((doc) => {
        list.push(DocObject(doc)); // Use push to add elements to the array
      });
    }
    return list;
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};
export let GetAllClasses = async () => {
  let list = [];
  let q = query(ClassesCollection);
  try {
    let querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      querySnapshot.forEach((doc) => {
        list.push(DocObject(doc)); // Use push to add elements to the array
      });
    }
    return list;
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};
export const GetTheScheduleForStd = async (
  grade,
  speciality,
  section,
  CurrentSem
) => {
  console.log(grade);
  console.log(speciality);
  console.log(section);
  console.log(CurrentSem);
  try {
    const q = query(
      SchedulesCollections,
      where("grade", "==", grade),
      where("speciality", "==", speciality),
      where("section", "==", section),
      where("sem", "==", CurrentSem)
    );

    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0]; // get the first matching document
      return DocObject(doc);
    }

    return null; // no schedule found
  } catch (error) {
    console.error("Error fetching schedule:", error);
    return null;
  }
};
export let GetStudentSubjects = async (student) => {
  let list = [];
  let q = query(
    SubjectsCollection,
    where("grade", "==", student.grade),
    where("speciality", "==", student.speciality)
  );

  try {
    let querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      querySnapshot.forEach((doc) => {
        list.push(DocObject(doc)); // Use push to add elements to the array
      });
    }

    return list;
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};

export let GetLessonsForSubject = async (id) => {
  let list = [];
  let q = query(LessonsCollection, where("subject", "==", id));

  try {
    let querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      querySnapshot.forEach((doc) => {
        list.push(DocObject(doc)); // Use push to add elements to the array
      });
    }

    return list;
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};
export let GetAllLessons = async () => {
  let list = [];
  let q = query(LessonsCollection);
  try {
    let querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      querySnapshot.forEach((doc) => {
        list.push(DocObject(doc)); // Use push to add elements to the array
      });
    }
    return list;
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};

export let GetAllGrps = async () => {
  let list = [];
  let q = query(LevelsAndGrpsCollection);
  try {
    let querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      querySnapshot.forEach((doc) => {
        list.push(DocObject(doc)); // Use push to add elements to the array
      });
    }
    return list;
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};

export let GetAllTheLogs = async () => {
  let list = [];
  let q = query(LoginsCollection);
  try {
    let querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      querySnapshot.forEach((doc) => {
        list.push(DocObject(doc)); // Use push to add elements to the array
      });
    }
    return list;
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};

export let GetAllThePatients = async () => {
  let list = [];
  let q = query(collectionUsers);
  try {
    let querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      querySnapshot.forEach((doc) => {
        list.push(DocObject(doc)); // Use push to add elements to the array
      });
    }
    return list;
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};

//--------------------
//--- get the bill for verification

//------------------------------------

export let GetStudentLogs = async (id) => {
  console.log(id);
  let list = [];
  let q = query(LoginsCollection, where("student", "==", id));
  try {
    let querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      querySnapshot.forEach((doc) => {
        list.push(DocObject(doc)); // Use push to add elements to the array
      });
    }
    return list;
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};

//------------------ connections and shared patients
//------------------
export let GetTeacherById = async (id) => {
  const docRef = doc(db, TeachersCollection.id, id);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return DocObject(docSnap);
  } else {
    console.log("No such document!");
    return undefined;
  }
};
export let GetTeacherTodaySessions = async (id) => {
  let list = [];
  let q = query(
    SessionsCollections,
    where("CreationDate", "==", gettheactdate()),
    where("teacherid", "==", id)
  );
  try {
    let querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      querySnapshot.forEach((doc) => {
        list.push(DocObject(doc));
      });
    }
    return list;
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};

export let GetStudentTodaySessions = async (grade, speciality, section) => {
  let list = [];
  let q = query(
    SessionsCollections,
    where("CreationDate", "==", gettheactdate()),
    where("grade", "==", grade),
    where("speciality", "==", speciality),
    where("section", "==", section)
  );
  try {
    let querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      querySnapshot.forEach((doc) => {
        list.push(DocObject(doc));
      });
    }
    return list;
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};
export let GetStudentsGradeSpecSec = async (grade, speciality, section) => {
  let list = [];
  let q = query(
    collectionUsers,
    where("grade", "==", grade),
    where("speciality", "==", speciality),
    where("section", "==", section)
  );
  try {
    let querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      querySnapshot.forEach((doc) => {
        list.push(DocObject(doc));
      });
    }
    return list;
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};
export let GetStudentsGradeSpecSecours = async (grade, speciality) => {
  let list = [];
  let q = query(
    collectionUsers,
    where("grade", "==", grade),
    where("speciality", "==", speciality)
  );
  try {
    let querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      querySnapshot.forEach((doc) => {
        list.push(DocObject(doc));
      });
    }
    return list;
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};
export let GetStudentsGradeSpecChuhnks = async (grade, speciality) => {
  let list = [];
  let q = query(
    StudentsListsCollection,
    where("grade", "==", grade),
    where("speciality", "==", speciality)
  );
  try {
    let querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      querySnapshot.forEach((doc) => {
        list.push(DocObject(doc));
      });
    }
    return list;
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};
export let GetTeacherSessionsPaginated = async (id, oldlist) => {
  let q;

  if (oldlist.length > 0) {
    const lastDoc = oldlist[oldlist.length - 1]?._ref; // assuming DocObject stores original doc.ref in _ref
    q = query(
      SessionsCollections,
      where("teacherid", "==", id),
      startAfter(lastDoc),
      limit(2)
    );
  } else {
    q = query(SessionsCollections, where("teacherid", "==", id), limit(2));
  }

  try {
    const snapshot = await getDocs(q);
    const newKids = snapshot.docs.map((doc) => {
      const obj = DocObject(doc);
      obj._ref = doc; // save doc for pagination
      return obj;
    });

    return [...oldlist, ...newKids]; // merged list
  } catch (error) {
    console.error("Error getting kids:", error);
    return oldlist; // fallback to current list
  }
};

export let GetStudentSessionsPaginated = async (
  grade,
  speciality,
  section,
  oldlist
) => {
  let q;

  if (oldlist.length > 0) {
    const lastDoc = oldlist[oldlist.length - 1]?._ref; // assuming DocObject stores original doc.ref in _ref
    q = query(
      SessionsCollections,
      where("grade", "==", grade),
      where("speciality", "==", speciality),
      where("section", "==", section),
      startAfter(lastDoc),
      limit(2)
    );
  } else {
    q = query(
      SessionsCollections,
      where("grade", "==", grade),
      where("speciality", "==", speciality),
      where("section", "==", section),
      limit(2)
    );
  }

  try {
    const snapshot = await getDocs(q);
    const newKids = snapshot.docs.map((doc) => {
      const obj = DocObject(doc);
      obj._ref = doc; // save doc for pagination
      return obj;
    });

    return [...oldlist, ...newKids]; // merged list
  } catch (error) {
    console.error("Error getting kids:", error);
    return oldlist; // fallback to current list
  }
};
//------------------------------------

export let GetSessionById = async (id) => {
  const docRef = doc(db, SessionsCollections.id, id);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return DocObject(docSnap);
  } else {
    console.log("No such document!");
    return undefined;
  }
};
export const listenToTeacherTodaySessions = (id, callback) => {
  const q = query(
    SessionsCollections,
    where("CreationDate", "==", gettheactdate()),
    where("teacherid", "==", id)
  );

  return onSnapshot(q, (querySnapshot) => {
    const sessions = [];
    querySnapshot.forEach((doc) => {
      sessions.push({ ...doc.data(), id: doc.id });
    });
    callback(sessions);
  });
};
export const listenToTeacherTodaySessionsForExams = (timeslot, callback) => {
  const q = query(
    SessionsCollections,
    where("CreationDate", "==", gettheactdate()),
    // where("CreationDate", "==", "2025-11-09"),
    where("time", "==", timeslot),
    where("examsession", "==", true)
  );

  return onSnapshot(q, (querySnapshot) => {
    const sessions = [];
    querySnapshot.forEach((doc) => {
      sessions.push({ ...doc.data(), id: doc.id });
    });
    callback(sessions);
  });
};
export const listenToTeacherTodaySessionsForExamsRatt = (
  timeslot,
  callback
) => {
  const q = query(
    SessionsCollections,
    where("CreationDate", "==", gettheactdate()),
    // where("CreationDate", "==", "2025-11-09"),
    where("time", "==", timeslot),
    where("rattsession", "==", true)
  );

  return onSnapshot(q, (querySnapshot) => {
    const sessions = [];
    querySnapshot.forEach((doc) => {
      sessions.push({ ...doc.data(), id: doc.id });
    });
    callback(sessions);
  });
};
export let GetAllExtraSessionList = async () => {
  let list = [];
  let q = query(ExtraSessionsListCollection);
  try {
    let querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      querySnapshot.forEach((doc) => {
        list.push(DocObject(doc)); // Use push to add elements to the array
      });
    }
    return list;
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};
export const GetAllSessionsTeacher = async (teacherrr, sem, from, to) => {
  try {
    let constraints = [
      where("teacherid", "==", teacherrr),
      where("sem", "==", sem),
    ];

    if (from) {
      constraints.push(where("CreationDate", ">", from));
    }

    if (to) {
      constraints.push(where("CreationDate", "<=", to));
    }

    const q = query(SessionsCollections, ...constraints);

    const snapshot = await getDocs(q);

    const newDocs = snapshot.docs.map((doc) => DocObject(doc));

    return [...newDocs];
  } catch (error) {
    console.error("Error getting sessions:", error);
    return [];
  }
};

export const GetAllSessionsTeacherShortCut = async (teacherrr, sem) => {
  try {
    const q = query(
      SessionsTSCCollections,
      where("teacherid", "==", teacherrr),
      where("sem", "==", sem)
    );

    const snapshot = await getDocs(q);

    const newDocs = snapshot.docs.map((doc) => DocObject(doc));

    return [...newDocs];
  } catch (error) {
    console.error("Error getting sessions:", error);
    return [];
  }
};
export let GetAllTeacherList = async () => {
  let list = [];
  let q = query(TeacehrsListCollection);
  try {
    let querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      querySnapshot.forEach((doc) => {
        list.push(DocObject(doc)); // Use push to add elements to the array
      });
    }
    return list;
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};