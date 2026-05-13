import * as types from "../actions/actionTypes";
import initialState from "./initialState";

export default function accountReducer(state = initialState.account, action) {
  switch (action.type) {
    case types.USER_LOGIN_SUCCESS:
      return state;
    case types.USER_LOGOUT_SUCCESS:
      return state;
    default:
      return state;
  }
}
