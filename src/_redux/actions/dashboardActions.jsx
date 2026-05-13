import * as types from "./actionTypes";
import * as dashboardApi from "../../_api/dashboardApi";
import { beginApiCall, apiCallError } from "./apiStatusActions";

export function loadNextPaymentSuccess(nextPayment) {
  return { type: types.LOAD_NEXT_PAYMENT_SUCCESS, nextPayment };
}

export function loadNextPayment(ClientId) {
  return function (dispatch) {
    dispatch(beginApiCall());
    return dashboardApi
      .getNextPayment(ClientId)
      .then((nextPayment) => {
        if (nextPayment.length === 0) {
          dispatch(loadNextPaymentSuccess([{ CurrentState: "None" }]));
        } else {
          dispatch(loadNextPaymentSuccess(nextPayment));
        }
      })
      .catch((error) => {
        dispatch(apiCallError(error));
        throw error;
      });
  };
}
