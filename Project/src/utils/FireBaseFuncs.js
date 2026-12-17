// @ts-nocheck
import { db } from "../firbase-config";
import { collection, getDocs } from "firebase/firestore";

export const AdminsCollections = collection(db, "admin");
export const TeachersCollection = collection(db, "teachers");
export const collectionUsers = collection(db, "students");
export const SchedulesCollections = collection(db, "schedules");
export const SessionsCollections = collection(db, "sessions");

export const collectionReviews = collection(db, "reviews");

export const LoginsCollection = collection(db, "logins");
export const LevelsAndGrpsCollection = collection(db, "levelsandgrps");
export const SubjectsCollection = collection(db, "subjects");
export const LessonsCollection = collection(db, "lessons");
export const ClassesCollection = collection(db, "classes");

//---------------------------------------------
export const ExtraSessionsCollection = collection(db, "ExtraSessions");
export const ExtraSessionsListCollection = collection(db, "ExtraSessionsList");
//----------------------------------------------
export const ExamsChunksCollection = collection(db, "ExamsChunks");
//-----------------------------------
export const SchedsChunksCollection = collection(db, "SchedsChunks");
export const StudentsListsCollection = collection(db, "studentsLists");
export const TeacehrsListCollection = collection(db, "TeachersList");

//------------------------------------------

export const RattarpageChunksCollection = collection(db, "RattarpageChunks");
export const SessionsTSCCollections = collection(db, "sessionsTeacherShortCut");

export const getDATA = async (collectionn) => {
  const data = await getDocs(collectionn);
  return data.docs.map((doc) => ({ ...doc.data(), id: doc.id }));
};
