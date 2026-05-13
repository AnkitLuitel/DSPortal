import * as types from "./actionTypes";
import * as appointmentApi from "../../_api/appointmentApi";
import { beginApiCall, apiCallError } from "./apiStatusActions";

export function loadAppointmentsSuccess(appointments) {
  return { type: types.LOAD_APPOINTMENTS_SUCCESS, appointments };
}

export function resetAppointmentsSuccess() {
  return { type: types.RESET_APPOINTMENTS_SUCCESS };
}

export function resetLocationsSuccess() {
  return { type: types.RESET_LOCATIONS_SUCCESS };
}

export function resetAvailableDatesSuccess() {
  return { type: types.RESET_AVAILABLE_DATES_SUCCESS };
}

export function resetAvailableHoursSuccess() {
  return { type: types.RESET_AVAILABLE_HOURS_SUCCESS };
}

export function resetAvailableServicesSuccess() {
  return { type: types.RESET_AVAILABLE_SERVICES_SUCCESS };
}

export function saveAppointmentOptimistic(appointments) {
  return { type: types.SAVE_APPOINTMENT_OPTIMISTIC, appointments };
}

export function deleteAppointmentOptimistic(appointments) {
  return { type: types.DELETE_APPOINTMENT_OPTIMISTIC, appointments };
}

export function deleteAppointmentLastOptimistic(appointments) {
  return { type: types.DELETE_APPOINTMENT_LAST_OPTIMISTIC, appointments };
}

export function createAppointmentSuccess(appointments) {
  return { type: types.CREATE_APPOINTMENT_SUCCESS, appointments };
}

export function loadLocationsSuccess(locations) {
  return { type: types.LOAD_LOCATIONS_SUCCESS, locations };
}

export function loadAvailableDatesSuccess(availableDates) {
  return { type: types.LOAD_AVAILABLE_DATES_SUCCESS, availableDates };
}

export function loadAvailableHoursSuccess(availableHours) {
  return { type: types.LOAD_AVAILABLE_HOURS_SUCCESS, availableHours };
}

export function loadAvailableServicesSuccess(availableServices) {
  return { type: types.LOAD_AVAILABLE_SERVICES_SUCCESS, availableServices };
}

export function loadAppointments(ClientId) {
  return function (dispatch) {
    dispatch(beginApiCall());
    return appointmentApi
      .getNextAppointment(ClientId)
      .then((appointments) => {
        if (appointments.length === 0) {
          dispatch(loadAppointmentsSuccess([{ CurrentState: "None" }]));
        } else {
          //Remove any inactive appointments if they got through
          const filteredAppointments = appointments.filter(
            (x) => x.appointmentStatusID === 1
          );
          if (filteredAppointments.length === 0) {
            dispatch(loadAppointmentsSuccess([{ CurrentState: "None" }]));
          } else {
            const sortedAppointments = filteredAppointments.sort(
              (a, b) => new Date(a.beginDT) - new Date(b.beginDT)
            );
            dispatch(loadAppointmentsSuccess(sortedAppointments));
          }
        }
      })
      .catch((error) => {
        dispatch(apiCallError(error));
        throw error;
      });
  };
}

export function deleteAppointment(params, apptCount) {
  return function (dispatch) {
    dispatch(beginApiCall());
    return appointmentApi
      .cancelAppointment(params)
      .then(() => {
        if (apptCount === 1) {
          dispatch(deleteAppointmentLastOptimistic([{ CurrentState: "None" }]));
        } else {
          dispatch(deleteAppointmentOptimistic(params));
        }
      })
      .catch((error) => {
        dispatch(apiCallError(error));
        throw error;
      });
  };
}

export function saveAppointment(id, params) {
  return function (dispatch) {
    dispatch(beginApiCall());
    return appointmentApi
      .updateAppointment(id, params)
      .then(() => {
        dispatch(loadAppointments(params.clientID));
      })
      .catch((error) => {
        dispatch(apiCallError(error));
        throw error;
      });
  };
}

export function createAppointment(params) {
  return function (dispatch) {
    dispatch(beginApiCall());
    return appointmentApi
      .createAppointment(params)
      .then(() => {
        dispatch(loadAppointments(params.clientID));
      })
      .catch((error) => {
        dispatch(apiCallError(error));
        throw error;
      });
  };
}

export function resetAppointments() {
  return function (dispatch) {
    dispatch(resetAppointmentsSuccess());
  };
}

export function loadLocationsWithinRadius(lat, lng, radius, dType, isTest, brand, clientID, serviceId) {
  return function (dispatch) {
    dispatch(beginApiCall());
    return appointmentApi
      .getLocationsWithinRadius(lat, lng, radius, dType, isTest, brand, clientID, serviceId)
      .then((locations) => {
        dispatch(loadLocationsSuccess(locations));
      })
      .catch((error) => {
        dispatch(apiCallError(error));
        throw error;
      });
  };
}

export function loadInstallLocationsWithinRadius(
  lat,
  lng,
  radius,
  dType,
  test,
  brandIdentifier,
  clientID,
  partnerList,
) {
  return function (dispatch) {
    dispatch(beginApiCall());
    return appointmentApi
      .getInstallLocationsWithinRadius(
        lat,
        lng,
        radius,
        dType,
        test,
        brandIdentifier,
        clientID,
      )
      .then((locations) => {
        if (locations.length === 0) {
          dispatch(loadLocationsSuccess([{ CurrentState: "None" }]));
        } else {
          let updatedLocations = [];
          // Use partner List to see if we have a partner in our return
          if (partnerList[0] === "0") {
            updatedLocations = locations.map((x) => ({
              ...x,
              partner: false,
            }));
          } else {
            // Split the locations into a partner array & nonpartner array
            // If there is a partner(s), place these locations at the top of the list
            let partnerArray = [];
            let nonpartnerArray = [];
            partnerList.forEach((e) => {
              let thisVal = locations.filter((x) => e.includes(x.locationID));
              if (thisVal.length !== 0) {
                partnerArray.push(thisVal[0]);
              }
            });
            partnerArray = partnerArray.map((x) => ({
              ...x,
              partner: true,
            }));
            nonpartnerArray = locations.map((x) => ({
              ...x,
              partner: false,
            }));

            let ids = new Set(partnerArray.map((x) => x.locationID));
            updatedLocations = [
              ...partnerArray,
              ...nonpartnerArray.filter((x) => !ids.has(x.locationID)),
            ];
          }

          dispatch(loadLocationsSuccess(updatedLocations));
        }
      })
      .catch((error) => {
        dispatch(apiCallError(error));
        throw error;
      });
  };
}

export function loadLocation(locationID) {
  return function (dispatch) {
    dispatch(beginApiCall());
    return appointmentApi
      .getLocation(locationID)
      .then((location) => {
        let locations = [];
        locations.push(location);
        dispatch(loadLocationsSuccess(locations));
        return location;
      })
      .catch((error) => {
        dispatch(apiCallError(error));
        throw error;
      });
  };
}

export function resetLocations() {
  return function (dispatch) {
    dispatch(resetLocationsSuccess());
  };
}

//changed by Ankit - convert current date to EST and compare with API returned dates by setting time to 0:0:0:0 for accurate comparison
export function loadAvailableDates(
  ClientID,
  Locationid,
  deviceType,
  appointmenttype,
  appointmentdate,
  vehicleid,
  // sameDay
) {
  return function (dispatch) {
    dispatch(beginApiCall());
    return appointmentApi
      .getAvailableDates(
        ClientID,
        Locationid,
        deviceType,
        appointmenttype,
        appointmentdate,
        vehicleid,
      )
      .then((availableDates) => {
        const now = new Date();
        const estString = now.toLocaleString("en-US", {
          timeZone: "America/New_York",
        });

        let startDate = new Date(estString);

        startDate.setHours(0, 0, 0, 0);

        startDate.setDate(startDate.getDate());

        const filterReturnedDates = (arr) =>
          arr.filter(({ date }) => {
            const apiDate = new Date(date);
            apiDate.setHours(0, 0, 0, 0);
            return apiDate >= startDate;
          });

        let filteredDates = filterReturnedDates(availableDates);

        if (filteredDates.length === 0) {
          dispatch(loadAvailableDatesSuccess([{ CurrentState: "None" }]));
        } else {
          dispatch(loadAvailableDatesSuccess(filteredDates));
        }
      })
      .catch((error) => {
        dispatch(apiCallError(error));
        throw error;
      });
  };
}

// export function loadAvailableDates(
//   ClientID,
//   Locationid,
//   deviceType,
//   appointmenttype,
//   appointmentdate
// ) {
//   return function (dispatch) {
//     dispatch(beginApiCall());
//     return appointmentApi
//       .getAvailableDates(
//         ClientID,
//         Locationid,
//         deviceType,
//         appointmenttype,
//         appointmentdate
//       )
//       .then((availableDates) => {
//         console.log("Available Dates from API:", availableDates);
//         //Ensure the date is great than tomorrow
//         let startDate = new Date();
//         console.log("startDate",startDate);
//         startDate.setDate(startDate.getDate() + 1);

//         const filterReturnedDates = (arr) =>
//           arr.filter(({ date }) => new Date(date) > startDate);
//         let filteredDates = filterReturnedDates(availableDates);
//         console.log(filteredDates);
//         if (filteredDates.length === 0) {
//           dispatch(loadAvailableDatesSuccess([{ CurrentState: "None" }]));
//         } else {
//           dispatch(loadAvailableDatesSuccess(filteredDates));
//         }
//       })
//       .catch((error) => {
//         dispatch(apiCallError(error));
//         throw error;
//       });
//   };
// }

export function resetAvailableDates() {
  return function (dispatch) {
    dispatch(resetAvailableDatesSuccess());
  };
}

//Changed Code by ankit
export function loadAvailableHours(
  ClientID,
  Locationid,
  devicetype,
  appointmenttype,
  appointmentdate
) {
  return function (dispatch) {
    dispatch(beginApiCall());
    dispatch(resetAvailableHoursSuccess()); 
    return appointmentApi
      .getAvailableTimes(
        ClientID,
        Locationid,
        devicetype,
        appointmenttype,
        appointmentdate
      )
      .then((availableHours) => {
        if (availableHours.length === 0) {
          dispatch(loadAvailableHoursSuccess([{ CurrentState: "None" }]));
        } else {
          const sortedHours = Array.from(
            new Set(availableHours.map((h) => h.hour))
          ).map((hour) => availableHours.find((h) => h.hour === hour));
          dispatch(loadAvailableHoursSuccess(sortedHours));
        }
      })
      .catch((error) => {
        dispatch(apiCallError(error));
        throw error;
      });
  };
}


// export function loadAvailableHours(
//   ClientID,
//   Locationid,
//   devicetype,
//   appointmenttype,
//   appointmentdate
// ) {
//   return function (dispatch) {
//     dispatch(beginApiCall());
//     return appointmentApi
//       .getAvailableTimes(
//         ClientID,
//         Locationid,
//         devicetype,
//         appointmenttype,
//         appointmentdate
//       )
//       .then((availableHours) => {
//         if (availableHours.length === 0) {
//           dispatch(loadAvailableHoursSuccess([{ CurrentState: "None" }]));
//         } else {
//           const sortedHours = availableHours.sort(
//             (a, b) => new Date(a.date) - new Date(b.date)
//           );
//           dispatch(loadAvailableHoursSuccess(sortedHours));
//         }
//       })
//       .catch((error) => {
//         dispatch(apiCallError(error));
//         throw error;
//       });
//   };
// }

export function resetAvailableHours() {
  return function (dispatch) {
    dispatch(resetAvailableHoursSuccess());
  };
}

export function loadAvailableServices(locationID, deviceType) {
  return function (dispatch) {
    dispatch(beginApiCall());
    return appointmentApi
      .getServices(locationID, deviceType)
      .then((availableServices) => {
        dispatch(loadAvailableServicesSuccess(availableServices));
      })
      .catch((error) => {
        dispatch(apiCallError(error));
        throw error;
      });
  };
}

export function resetAvailableServices() {
  return function (dispatch) {
    dispatch(resetAvailableHoursSuccess());
  };
}


export function loadPriceQuoteDetails(priceQuoteGuid) {
  return function (dispatch) {
    dispatch(beginApiCall());
    return appointmentApi
      .getPriceQuoteDetails(priceQuoteGuid)
      .then((quoteData) => {
        let quotes = [];
        quotes.push(quoteData);
        dispatch(loadLocationsSuccess(quotes));
        return quoteData;
      })
      .catch((error) => {
        dispatch(apiCallError(error));
        throw error;
      });
  };
}
