import * as types from "../actions/actionTypes";
import initialState from "./initialState";

export default function userLocationReducer(
  state = initialState.userLocation,
  action
) {
  switch (action.type) {
    case types.LOAD_USER_LOCATION_SUCCESS:
      return action.userLocation;
    default:
      return state;
  }
}
