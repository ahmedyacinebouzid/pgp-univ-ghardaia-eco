import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  CurrentUserInfo: { id: "" },

  //---------- language
  OpenPagesLang: "ar",

  //------------------------------------
  StudentsList: [],
  TeachersList: [],
  systemcontrol: "",
  UserLogins: [],
  Groupesandsections: [],

  LoginTken: false,
  Subjects: [],
  Lessons: [],
  SchedulesList: [],
  PDFFilesLoaded: [],
  TodaysTeacherSessions: [],
  SessionsPaginated: [],
  CurrentUserScheduleTable: [],
  StudentsListForteacher: [],
  TeacherSessionsPaginated: [],
  CurrentStudentSchedule: { id: "" },
  TodaysStudentGradeSpecSecSessions: [],
  StudentSessionsPaginated: [],
  Loading: false,
  ShwoUser: "firstpage",
  Design: { primaryColor: "#37C472" },
  SelectedStudent: undefined,
  //-------------
  TextEditorContent: "<p></p>",
  IntroductionDone: false,

  CurrentSem: "s1",
  Classes: [],

  //-----------------
  ExtraSessionsList: [],

  ExtraSessionShotCutList: [],
  SelectedExtraSession: undefined,
  //----------------
  ExamsList: [],

  //---------------
  StudentsListsChunks: [],

  //---------------
  RattarpageChunksList: [],
};

export const generalinfoSlice = createSlice({
  name: "CurrentUserId",
  initialState,
  reducers: {
    EditCurrentUserInfo: (state, action) => {
      state.CurrentUserInfo = action.payload;
    },

    EditOpenPagesLang: (state, action) => {
      state.OpenPagesLang = action.payload;
    },

    EditStudentsList: (state, action) => {
      state.StudentsList = action.payload;
    },

    Editsystemcontrol: (state, action) => {
      state.systemcontrol = action.payload;
    },

    EditUserLogins: (state, action) => {
      state.UserLogins = action.payload;
    },

    EditLoginTken: (state, action) => {
      state.LoginTken = action.payload;
    },

    EditGroupesandsections: (state, action) => {
      state.Groupesandsections = action.payload;
    },

    EditSubjects: (state, action) => {
      state.Subjects = action.payload;
    },

    EditLessons: (state, action) => {
      state.Lessons = action.payload;
    },

    EditPDFFilesLoaded: (state, action) => {
      state.PDFFilesLoaded = action.payload;
    },

    EditTextEditorContent: (state, action) => {
      state.TextEditorContent = action.payload;
    },

    EditLoading: (state, action) => {
      state.Loading = action.payload;
    },
    EditShwoUser: (state, action) => {
      state.ShwoUser = action.payload;
    },
    EditDesign: (state, action) => {
      state.Design = action.payload;
    },
    EditSelectedStudent: (state, action) => {
      state.SelectedStudent = action.payload;
    },
    EditTeachersList: (state, action) => {
      state.TeachersList = action.payload;
    },
    EditSchedulesList: (state, action) => {
      state.SchedulesList = action.payload;
    },
    EditCurrentUserScheduleTable: (state, action) => {
      state.CurrentUserScheduleTable = action.payload;
    },

    EditSessionsPaginated: (state, action) => {
      state.SessionsPaginated = action.payload;
    },
    EditTodaysTeacherSessions: (state, action) => {
      state.TodaysTeacherSessions = action.payload;
    },

    EditStudentsListForteacher: (state, action) => {
      state.StudentsListForteacher = action.payload;
    },
    EditTeacherSessionsPaginated: (state, action) => {
      state.TeacherSessionsPaginated = action.payload;
    },

    EditCurrentStudentSchedule: (state, action) => {
      state.CurrentStudentSchedule = action.payload;
    },

    EditTodaysStudentGradeSpecSecSessions: (state, action) => {
      state.TodaysStudentGradeSpecSecSessions = action.payload;
    },
    EditStudentSessionsPaginated: (state, action) => {
      state.StudentSessionsPaginated = action.payload;
    },
    EditIntroductionDone: (state, action) => {
      state.IntroductionDone = action.payload;
    },
    EditCurrentSem: (state, action) => {
      state.CurrentSem = action.payload;
    },
    EditClasses: (state, action) => {
      state.Classes = action.payload;
    },

    //-------------------

    EditExtraSessionsList: (state, action) => {
      state.ExtraSessionsList = action.payload;
    },
    EditExtraSessionShotCutList: (state, action) => {
      state.ExtraSessionShotCutList = action.payload;
    },
    EditSelectedExtraSession: (state, action) => {
      state.SelectedExtraSession = action.payload;
    },
    //-----------------

    EditExamsList: (state, action) => {
      state.ExamsList = action.payload;
    },
    EditStudentsListsChunks: (state, action) => {
      state.StudentsListsChunks = action.payload;
    },
    //--------------------------
    EditRattarpageChunksList: (state, action) => {
      state.RattarpageChunksList = action.payload;
    },

    //-------------------------
    ResetStore: () => initialState,
  },
});

export const UpdatCurrentUserInfo = (item) => async (dispatch) => {
  dispatch(EditCurrentUserInfo(item));
};
///////--------------------------------------

export const UpdatStudentsList = (item) => async (dispatch) => {
  dispatch(EditStudentsList(item));
};

export const Updatsystemcontrol = (item) => async (dispatch) => {
  dispatch(Editsystemcontrol(item));
};

export const UpdatUserLogins = (item) => async (dispatch) => {
  dispatch(EditUserLogins(item));
};

export const UpdatLoginTken = (item) => async (dispatch) => {
  dispatch(EditLoginTken(item));
};

export const UpdatGroupesandsections = (item) => async (dispatch) => {
  dispatch(EditGroupesandsections(item));
};

export const UpdatSubjects = (item) => async (dispatch) => {
  dispatch(EditSubjects(item));
};

export const UpdatLessons = (item) => async (dispatch) => {
  dispatch(EditLessons(item));
};

export const UpdatPDFFilesLoaded = (item) => async (dispatch) => {
  dispatch(EditPDFFilesLoaded(item));
};

export const UpdatTextEditorContent = (item) => async (dispatch) => {
  dispatch(EditTextEditorContent(item));
};

export const UpdatLoading = (item) => async (dispatch) => {
  dispatch(EditLoading(item));
};

export const UpdatShwoUsers = (item) => async (dispatch) => {
  dispatch(EditShwoUser(item));
};

export const UpdatOpenPagesLang = (item) => async (dispatch) => {
  dispatch(EditOpenPagesLang(item));
};

export const UpdatDesign = (item) => async (dispatch) => {
  dispatch(EditDesign(item));
};
export const UpdatSelectedStudent = (item) => async (dispatch) => {
  dispatch(EditSelectedStudent(item));
};
export const UpdatTeachersList = (item) => async (dispatch) => {
  dispatch(EditTeachersList(item));
};

export const UpdatSchedulesList = (item) => async (dispatch) => {
  dispatch(EditSchedulesList(item));
};

export const UpdatCurrentUserScheduleTable = (item) => async (dispatch) => {
  dispatch(EditCurrentUserScheduleTable(item));
};

export const UpdatTodaysTeacherSessions = (item) => async (dispatch) => {
  dispatch(EditTodaysTeacherSessions(item));
};

export const UpdatSessionsPaginated = (item) => async (dispatch) => {
  dispatch(EditSessionsPaginated(item));
};

export const UpdatStudentsListForteacher = (item) => async (dispatch) => {
  dispatch(EditStudentsListForteacher(item));
};

export const UpdatTeacherSessionsPaginated = (item) => async (dispatch) => {
  dispatch(EditTeacherSessionsPaginated(item));
};

export const UpdatCurrentStudentSchedule = (item) => async (dispatch) => {
  dispatch(EditCurrentStudentSchedule(item));
};

export const UpdatStudentSessionsPaginated = (item) => async (dispatch) => {
  dispatch(EditStudentSessionsPaginated(item));
};
export const UpdatTodaysStudentGradeSpecSecSessions =
  (item) => async (dispatch) => {
    dispatch(EditTodaysStudentGradeSpecSecSessions(item));
  };

export const UpdatIntroductionDone = (item) => async (dispatch) => {
  dispatch(EditIntroductionDone(item));
};

export const UpdatCurrentSem = (item) => async (dispatch) => {
  dispatch(EditCurrentSem(item));
};

export const UpdatClasses = (item) => async (dispatch) => {
  dispatch(EditClasses(item));
};
//----------

export const UpdatExtraSessionsList = (item) => async (dispatch) => {
  dispatch(EditExtraSessionsList(item));
};

export const UpdatExtraSessionShotCutList = (item) => async (dispatch) => {
  dispatch(EditExtraSessionShotCutList(item));
};

export const UpdatSelectedExtraSession = (item) => async (dispatch) => {
  dispatch(EditSelectedExtraSession(item));
};

export const UpdatExamsList = (item) => async (dispatch) => {
  dispatch(EditExamsList(item));
};

export const UpdatStudentsListsChunks = (item) => async (dispatch) => {
  dispatch(EditStudentsListsChunks(item));
};

export const UpdatRattarpageChunksList = (item) => async (dispatch) => {
  dispatch(EditRattarpageChunksList(item));
};
export const {
  EditCurrentUserInfo,
  EditOpenPagesLang,
  EditStudentsList,
  Editsystemcontrol,
  EditUserLogins,
  EditLoginTken,
  EditGroupesandsections,
  EditSubjects,
  EditPDFFilesLoaded,
  EditLessons,
  EditTextEditorContent,
  EditLoading,
  EditShwoUser,
  EditDesign,
  EditSelectedStudent,
  EditTeachersList,
  EditSchedulesList,
  EditCurrentUserScheduleTable,
  EditTodaysTeacherSessions,
  EditSessionsPaginated,
  EditStudentsListForteacher,
  EditTeacherSessionsPaginated,
  EditCurrentStudentSchedule,
  EditTodaysStudentGradeSpecSecSessions,
  EditStudentSessionsPaginated,
  EditIntroductionDone,
  EditCurrentSem,
  EditClasses,
  //---------------
  EditExtraSessionsList,
  EditExtraSessionShotCutList,
  EditSelectedExtraSession,
  //-------------
  EditExamsList,
  EditStudentsListsChunks,

  EditRattarpageChunksList,
  //-----------
  ResetStore,
} = generalinfoSlice.actions;
export default generalinfoSlice.reducer;
