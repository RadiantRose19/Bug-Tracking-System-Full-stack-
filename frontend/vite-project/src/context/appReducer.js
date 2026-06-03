export const ACTIONS = {
  SET_LOADING: "SET_LOADING",
  SET_MESSAGE: "SET_MESSAGE",
  SET_ERROR: "SET_ERROR",
  CLEAR_STATUS: "CLEAR_STATUS",
  SET_USER: "SET_USER",
  LOGOUT: "LOGOUT",
  SET_USERS: "SET_USERS",
  SET_DATASET: "SET_DATASET",
  SET_TAB: "SET_TAB",
};

export const initialState = {
  user: JSON.parse(localStorage.getItem("user") || "null"),
  token: localStorage.getItem("token") || "",
  isAuthenticated: Boolean(localStorage.getItem("token")),
  loading: false,
  message: "",
  error: "",
  users: [],
  dataset: null,
  activeTab: "login",
};

export const appReducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.SET_LOADING:
      return { ...state, loading: action.payload, error: "", message: "" };
    case ACTIONS.SET_MESSAGE:
      return { ...state, message: action.payload, error: "" };
    case ACTIONS.SET_ERROR:
      return { ...state, error: action.payload, message: "", loading: false };
    case ACTIONS.CLEAR_STATUS:
      return { ...state, error: "", message: "" };
    case ACTIONS.SET_USER:
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        loading: false,
        error: "",
      };
    case ACTIONS.LOGOUT:
      return {
        ...state,
        user: null,
        token: "",
        isAuthenticated: false,
        loading: false,
        message: "",
        error: "",
      };
    case ACTIONS.SET_USERS:
      return { ...state, users: action.payload, loading: false, error: "" };
    case ACTIONS.SET_DATASET:
      return { ...state, dataset: action.payload, loading: false, error: "" };
    case ACTIONS.SET_TAB:
      return { ...state, activeTab: action.payload, error: "", message: "" };
    default:
      return state;
  }
};