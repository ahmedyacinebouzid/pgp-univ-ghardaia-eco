import React from "react";
import { useDispatch, useSelector } from "react-redux";

import { addDoc, serverTimestamp } from "firebase/firestore";
import {
  UpdatLoading,
  UpdatTodaysTeacherSessions,
} from "../../../context/slices/generalinfoSlice";
import {
  getFormattedTimetocomp,
  gettheactdate,
} from "../../../utils/ActualDate";
import {
  SessionsCollections,
  StudentsListsCollection,
} from "../../../utils/FireBaseFuncs";
import {
  GetStudentsGradeSpecChuhnks,
  GetStudentsGradeSpecSecours,
} from "../../../utils/DataBaseInter";
import { AddStudent } from "../../../utils/StudentsListHandler";
function generateRandomList() {
  const result = [];

  for (let i = 0; i < 200; i++) {
    result.push({
      matricule: "M" + Math.floor(Math.random() * 999999),
      id: Math.floor(Math.random() * 99999999),
      lastnameAR: "LN" + Math.floor(Math.random() * 9999),
      firstnameAR: "FN" + Math.floor(Math.random() * 9999),
      present: false,
    });
  }

  return result;
}

function StartSession2({ currentSession, distance, allowed }) {
  console.log(currentSession);
  const dispatch = useDispatch();

  const CurrentUserInfo = useSelector(
    (state) => state.generalInfo.CurrentUserInfo
  );
  const CurrentSem = useSelector((state) => state.generalInfo.CurrentSem);

  const TodaysTeacherSessions = useSelector(
    (state) => state.generalInfo.TodaysTeacherSessions
  );
  const StartTheSession = async () => {
    //-------------------------------------

    dispatch(UpdatLoading(true));
    if (!currentSession.linkedsession) {
      //---we need to handle attendacne here

      let attlsit = [];
      if (!currentSession.rattsession) {
        //-- start by getting the chuhks
        let hunks = await GetStudentsGradeSpecChuhnks(
          currentSession.grade,
          currentSession.speciality
        );
        console.log(hunks);
        if (hunks.length > 0) {
          //-- we use chubnks
          attlsit = hunks.flatMap((e) => e.list || []);
        } else {
          //---- else we use students collection and create the chunks at tthe same time
          const students = await GetStudentsGradeSpecSecours(
            currentSession.grade,
            currentSession.speciality
          );
          console.log(students);

          // if (students.length > 0) {
          const studentsListDB = students.map((e) => ({
            // grade: e.grade,
            // speciality: e.speciality,
            section: e.section,
            matricule: e.matricule,
            id: e.id,

            uid: e.uid,
            lastnameAR: e.lastnameAR,
            firstnameAR: e.firstnameAR,
            sousgrp: e.sousgrp ? e.sousgrp : "",
          }));

          attlsit = studentsListDB;
        }

        if (currentSession.type == "TP" || currentSession.type == "TD") {
          attlsit = attlsit.filter((e) => e.section == currentSession.section);
          //--- split session
          // if (currentSession.splitsession) {
          //   attlsit = attlsit.filter(
          //     (e) => e.sousgrp == currentSession.sousgrp
          //   );
          // }
        } else {
          //-- incase of cours or exams or consultation
        }
        //--- resize klsit
        attlsit = attlsit.map((e) => ({
          matricule: e.matricule,
          id: e.id,
          lastnameAR: e.lastnameAR,
          firstnameAR: e.firstnameAR,
          sousgrp: e.sousgrp ? e.sousgrp : "",
          present: false,
        }));
      } else {
        //--- wehave the lsiot alread
        attlsit = currentSession.attendance;
        console.log(attlsit);
      }

      //--- testing by random
      //attlsit = generateRandomList();
      console.log(attlsit.length);

      let sessionobject = {
        subjectid: currentSession.subjectid,
        subjectname: currentSession.subjectname,
        classroom: currentSession.classroom ? currentSession.classroom : "",
        classdocid: currentSession.classdocid ? currentSession.classdocid : "",
        teacher: currentSession.teacher
          ? currentSession.teacher
          : CurrentUserInfo.lastnameAR + " " + CurrentUserInfo.firstnameAR,
        teacherid: currentSession.teacherid
          ? currentSession.teacherid
          : CurrentUserInfo.id,
        day: currentSession.day,
        time: currentSession.time,
        type: currentSession.type ? currentSession.type : "",
        grade: currentSession.grade ? currentSession.grade : "",
        section: currentSession.section ? currentSession.section : "",
        extrasession: currentSession.extrasession
          ? currentSession.extrasession
          : false,
        examsession: currentSession.examsession
          ? currentSession.examsession
          : false,
        date: currentSession.extrasession ? currentSession.date : "",
        teachers: currentSession.examsession ? currentSession.teachers : [],
        classrooms:
          currentSession.examsession || currentSession.rattsession
            ? currentSession.classrooms
            : [],
        createdby: CurrentUserInfo.id,
        allowed: allowed,
        distance: distance,
        sem: CurrentSem,
        speciality: currentSession.speciality ? currentSession.speciality : "",
        splitsession: currentSession.splitsession
          ? currentSession.splitsession
          : "",
        linkedsession: currentSession.linkedsession
          ? currentSession.linkedsession
          : "",
        sousgrp: currentSession.sousgrp ? currentSession.sousgrp : "",

        rattsession: currentSession.rattsession
          ? currentSession.rattsession
          : "",
        rattorextra: currentSession.rattorextra
          ? currentSession.rattorextra
          : "",

        CreationDate: gettheactdate(),
        CreationHour: getFormattedTimetocomp(),
        createdAt: serverTimestamp(), // server time here

        attendance: attlsit ? attlsit : [],
      };

      if (sessionobject.attendance) {
        console.log(sessionobject.attendance);
        console.log(sessionobject);
        const docRef = await addDoc(SessionsCollections, sessionobject);
        sessionobject = {
          ...sessionobject,
          id: docRef.id,
        };

        let list = TodaysTeacherSessions;
        list = list.concat(sessionobject);
        dispatch(UpdatTodaysTeacherSessions(list));
        if (sessionobject.attendance.length > 0) {
        } else {
          alert(
            "تم تسجيل الحصة لكن قائمة الطلبة غير متوفرة حاليا .لا يمكن تسجيل حضور الطلبة للحصة الحالية"
          );
        }
      } else {
        alert("حصل عطل في انشاء الحصة الرجاء المحاولة مجددا");
      }
    } else {
      ///--- if linked session we need to be careful
      //--- we gather the grp/speciality and create list of grade/spec and go over them all

      let listofgrdspec = currentSession.gradeSpecList.concat({
        grade: currentSession.grade,
        speciality: currentSession.speciality,
      });

      // IMPORTANT: for...of gives us the actual element
      // Each iteration will COMPLETELY finish before the next one starts
      for (const el of listofgrdspec) {
        console.log("======================================");
        console.log("START PROCESSING:", el);

        let attlsit = [];

        // ----------------------------------------------------
        // 1. Get students chunks
        // ----------------------------------------------------
        let hunks = await GetStudentsGradeSpecChuhnks(el.grade, el.speciality);

        console.log("Chunks:", hunks);

        if (hunks.length > 0) {
          // We use chunks
          attlsit = hunks.flatMap((e) => e.list || []);
        } else {
          // ----------------------------------------------------
          // 2. No chunks -> get students collection
          // ----------------------------------------------------
          const students = await GetStudentsGradeSpecSecours(
            el.grade,
            el.speciality
          );

          console.log("Students:", students);

          const studentsListDB = students.map((e) => ({
            section: e.section,
            matricule: e.matricule,
            id: e.id,
            uid: e.uid,
            lastnameAR: e.lastnameAR,
            firstnameAR: e.firstnameAR,
            sousgrp: e.sousgrp ? e.sousgrp : "",
          }));

          attlsit = studentsListDB;
        }

        // ----------------------------------------------------
        // 3. Prepare attendance list
        // ----------------------------------------------------
        attlsit = attlsit.map((e) => ({
          matricule: e.matricule,
          id: e.id,
          lastnameAR: e.lastnameAR,
          firstnameAR: e.firstnameAR,
          sousgrp: e.sousgrp ? e.sousgrp : "",
          present: false,
        }));

        console.log(
          `Attendance for ${el.grade} - ${el.speciality}:`,
          attlsit.length
        );

        // ----------------------------------------------------
        // 4. Create session object
        // ----------------------------------------------------
        const sessionobject = {
          subjectid: currentSession.subjectid,
          subjectname: currentSession.subjectname,

          classroom: currentSession.classroom ? currentSession.classroom : "",

          classdocid: currentSession.classdocid
            ? currentSession.classdocid
            : "",

          teacher: currentSession.teacher
            ? currentSession.teacher
            : CurrentUserInfo.lastnameAR + " " + CurrentUserInfo.firstnameAR,

          teacherid: currentSession.teacherid
            ? currentSession.teacherid
            : CurrentUserInfo.id,

          day: currentSession.day,
          time: currentSession.time,

          type: currentSession.type ? currentSession.type : "",

          // IMPORTANT:
          // grade/speciality come from the current element
          grade: el.grade ? el.grade : "",

          section: currentSession.section ? currentSession.section : "",

          extrasession: currentSession.extrasession
            ? currentSession.extrasession
            : false,

          examsession: currentSession.examsession
            ? currentSession.examsession
            : false,

          date: currentSession.extrasession ? currentSession.date : "",

          teachers: currentSession.examsession ? currentSession.teachers : [],

          classrooms:
            currentSession.examsession || currentSession.rattsession
              ? currentSession.classrooms
              : [],

          createdby: CurrentUserInfo.id,

          allowed: allowed,
          distance: distance,

          sem: CurrentSem,

          speciality: el.speciality ? el.speciality : "",

          splitsession: currentSession.splitsession
            ? currentSession.splitsession
            : "",

          linkedsession: currentSession.linkedsession
            ? currentSession.linkedsession
            : "",

          sousgrp: currentSession.sousgrp ? currentSession.sousgrp : "",

          rattsession: currentSession.rattsession
            ? currentSession.rattsession
            : "",

          rattorextra: currentSession.rattorextra
            ? currentSession.rattorextra
            : "",

          CreationDate: gettheactdate(),
          CreationHour: getFormattedTimetocomp(),

          createdAt: serverTimestamp(),

          attendance: attlsit,
        };

        // ----------------------------------------------------
        // 5. Add THIS session to Firestore
        // ----------------------------------------------------
        console.log("ADDING SESSION:", sessionobject);

        const docRef = await addDoc(SessionsCollections, sessionobject);

        // ----------------------------------------------------
        // 6. Add Firestore ID
        // ----------------------------------------------------
        const savedSession = {
          ...sessionobject,
          id: docRef.id,
        };

        console.log("SESSION SAVED:", savedSession);

        // ----------------------------------------------------
        // 7. Update today's sessions
        // ----------------------------------------------------
        let list = TodaysTeacherSessions;

        list = list.concat(savedSession);

        dispatch(UpdatTodaysTeacherSessions(list));

        // ----------------------------------------------------
        // 8. Attendance warning
        // ----------------------------------------------------
        if (savedSession.attendance.length === 0) {
          alert(
            `تم تسجيل الحصة لـ ${el.grade} - ${el.speciality} لكن قائمة الطلبة غير متوفرة حاليا . لا يمكن تسجيل حضور الطلبة للحصة الحالية`
          );
        }

        console.log("FINISHED PROCESSING:", el.grade, el.speciality);

        // ----------------------------------------------------
        // IMPORTANT:
        // Because addDoc() above was awaited, execution reaches
        // here ONLY after this element is completely finished.
        //
        // Then the loop automatically moves to the next element.
        // ----------------------------------------------------
      }
    }

    setTimeout(() => {
      dispatch(UpdatLoading(false));
    }, 1500);
  };

  return (
    <div dir="ltr" className="flex justify-end mt-6">
      <button
        onClick={() => StartTheSession()}
        className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 
                 text-white px-6 py-3 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 
                 text-sm font-semibold flex items-center gap-2"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-5 h-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M14.752 11.168l-6.518-3.759A1 1 0 007 8.24v7.52a1 1 0 001.234.97l6.518-3.76a1 1 0 000-1.742z"
          />
        </svg>
        اضغط لتسجيل الحصة
      </button>
    </div>
  );
}

export default StartSession2;
