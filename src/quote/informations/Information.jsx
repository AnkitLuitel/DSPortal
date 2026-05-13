import React, { useState, useEffect, useRef } from "react";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import PropTypes from "prop-types";
import StateId from "./StateId";
import Address from "./Address";
import Cookies from "universal-cookie";
import { stateFunctions } from "../../_helpers/US-States";
import {
  loadStates,
  getRegionId,
  loadRegions,
} from "../../_redux/actions/dataListActions";
import { loadProfile } from "../../_redux/actions/profileActions";
import LossProtection from "./LossProtection";
import FinalConfirmation from "./FinalConfirmation";
import { LifeSafer } from "../../_helpers/BrandConstants";
import { loadAppointments } from "../../_redux/actions/appointmentActions";
import { connect } from "react-redux";
import { BarLoader } from "@/_components";
import { useTranslation } from "react-i18next";
import makeStyles from "@mui/styles/makeStyles";

const CardWrapper = ({ title, open, completed, children, description }) => {
  return (
    <Box
      sx={{
        mb: 2,
        p: 2,
        width: { xs: "100%", sm: "440px" },
        borderRadius: 2,
        backgroundColor: completed ? "rgba(118, 188, 33, 0.3)" : "#fff",
        boxShadow: completed ? "none" : "0px 2px 8px rgba(0,0,0,0.15)",
      }}
    >
      <Typography
        sx={{
          fontWeight: 600,
          fontSize: "18px",
          mb: open ? 0.5 : 0,
        }}
      >
        {title}
      </Typography>
      {description && !completed && (
        <Typography
          sx={{
            fontSize: 14,
            mb: open ? 2 : 0,
          }}
        >
          {description}
        </Typography>
      )}
      {open && children}
    </Box>
  );
};

CardWrapper.propTypes = {
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  open: PropTypes.bool.isRequired,
  completed: PropTypes.bool,
  children: PropTypes.node,
};

const useStyles = makeStyles(() => ({
  cardHeader: {
    fontSize: 24,
    fontWeight: 600,
  },
}));

const Information = ({
  potentionInfoClient,
  getRegionId,
  loadRegions,
  states,
  loadStates,
  appointments,
  loadAppointments,
  loadProfile,
  profile,
}) => {
  const countryCode = sessionStorage.getItem("LSCountryCode");
  const clientData = JSON.parse(sessionStorage.getItem("clientData"));
  const cookies = new Cookies();
  const { t } = useTranslation();
  const isMountedRef = useRef(null);
  const [localeCountries, setLocaleCountries] = useState([]);
  const [regionsList, setRegionsList] = useState(null);
  const [localRegions, setLocalRegions] = useState([]);
  const [regionId, setRegionId] = useState(null);
  const [countryData, setCountryData] = useState(null);
  const [selectedStateRegionId, setSelectedStateRegionId] = useState(null);
  const [isLoadedNewzealandApi, setIsLoadedNewzealandApi] = useState(false);
  const [countyList, setCountyList] = useState(null);
  const classes = useStyles();
  // const [profileData, setProfileData] = useState(null);

  if (!clientData) {
    return (
      <Grid sx={{ display: "flex", justifyContent: "center", py: 4 }}>
        <BarLoader />
      </Grid>
    );
  }

  useEffect(() => {
    isMountedRef.current = true;
    if (isMountedRef.current && potentionInfoClient?.clientID) {
      loadAppointments(potentionInfoClient?.clientID).catch((error) => {
        console.log("Loading appointments failed! " + error);
      });
    }
    return () => (isMountedRef.current = false);
  }, []);

  useEffect(() => {
    if (
      clientData !== undefined ||
      clientData !== null ||
      potentionInfoClient?.clientID
    ) {
      loadProfile(potentionInfoClient?.clientID).catch(() => {});
      if (profile[0]?.CurrentState !== "Undefined") {
        const newData = { ...clientData, ...profile[0] };
        sessionStorage.setItem("clientData", JSON.stringify(newData));
      }
      // getProfile(potentionInfoClient?.clientID)
      //   .then((data) => {
      //     if (data && data.length > 0) {
      //       setProfileData(data);
      //       const newData = { ...clientData, ...data[0] };
      //       sessionStorage.setItem("clientData", JSON.stringify(newData));
      //     }
      //   })
      //   .catch((error) => {
      //     console.log("Loading profile failed! " + error);
      //   });
    }
  }, []);

  const isStatesLoading =
    !states || states.length === 0 || states[0]?.CurrentState === "Undefined";

  useEffect(() => {
    isMountedRef.current = true;
    if (isMountedRef.current && profile[0]) {
      let country =
        countryCode === "USA" &&
        profile[0]?.country &&
        profile[0]?.country !== "USA"
          ? profile[0]?.country
          : countryCode;
      const countryInfo = stateFunctions.findCountryNameCode(
        country,
        localeCountries,
      );
      setCountryData(countryInfo);
    }
    return () => (isMountedRef.current = false);
  }, [profile[0], localeCountries, regionId]);

  useEffect(() => {
    isMountedRef.current = true;
    if (isMountedRef.current && profile[0]) {
      const regionInfo = stateFunctions.findCountryNameCode(
        profile[0]?.country,
        localeCountries,
      );
      if (regionInfo) {
        loadRegions(regionInfo.regionId)
          .then((regionArray) => setLocalRegions(regionArray))
          .catch((error) =>
            console.log("Loading Client Regions failed! " + error),
          );
      }
    }
    return () => (isMountedRef.current = false);
  }, [profile, localeCountries]);

  useEffect(() => {
    isMountedRef.current = true;
    if (localeCountries.length === 0) {
      let regionSearchObj =
        countryCode === "AU"
          ? { regionTypeId: 7, description: "Oceania" }
          : countryCode === "EU"
            ? { regionTypeId: 7, description: "European Union" }
            : { regionTypeId: 7, description: "North America" };
      getRegionId(regionSearchObj)
        .then((regionId) => loadRegions(regionId))
        .then((countriesArray) => setLocaleCountries(countriesArray))
        .catch((error) =>
          console.log("Loading Countries Regions failed! " + error),
        );
    }
    return () => (isMountedRef.current = false);
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    if (regionId) {
      loadRegions(regionId)
        .then((regionDatas) => {
          setRegionsList(regionDatas);
          setIsLoadedNewzealandApi(false);
        })
        .catch((error) =>
          console.log("Loading Client Regions failed! " + error),
        );
    }
    return () => (isMountedRef.current = false);
  }, [regionId, isLoadedNewzealandApi]);

  useEffect(() => {
    isMountedRef.current = true;
    if (
      isMountedRef.current &&
      (!states || states[0]?.CurrentState === "Undefined")
    ) {
      const countryId = countryCode === "USA" ? 1 : 4;
      const entryType = cookies.get("lsEnrollmentEntryType");
      const isTest = entryType === "Test";
      loadStates({
        PortalId: 2,
        CountryId: countryId,
        BrandIdentifier: LifeSafer,
        IncludeTest: isTest,
      });
    }
    return () => (isMountedRef.current = false);
  }, []);

  const europeState = () => {
    let states = [
      {
        shortName: "NZL",
        label: "New Zealand",
      },
    ];
    if (clientData?.country == "KOR") {
      states = [
        {
          shortName: "KOR",
          label: "South Korea",
        },
      ];
    }
    return states;
  };

  const stateData = stateFunctions.getStateNameFromShortName(
    clientData?.dlState,
    states,
  );

  const stateList =
    clientData?.country === "NZL" || clientData?.country === "KOR"
      ? europeState()
      : stateFunctions.mapStatesToList(states);

  useEffect(() => {
    isMountedRef.current = true;
    if (isMountedRef.current && selectedStateRegionId) {
      loadRegions(selectedStateRegionId)
        .then((countiesData) => setCountyList(countiesData))
        .catch((error) =>
          console.log("Loading Client Regions failed! " + error),
        );
    }
    return () => (isMountedRef.current = false);
  }, [selectedStateRegionId]);

  const INFO_STEPS = {
    STATE: "STATE",
    ADDRESS: "ADDRESS",
    LOSS: "LOSS",
    CONFIRM: "CONFIRM",
  };
  const [infoStep, setInfoStep] = useState(
    () => sessionStorage.getItem("infoStep") || INFO_STEPS.STATE,
  );

  useEffect(() => sessionStorage.setItem("infoStep", infoStep), [infoStep]);

  const completeStep = (currentKey, nextStep) => {
    sessionStorage.setItem(`completed_${currentKey}`, "true");
    setInfoStep(nextStep);
  };

  useEffect(() => {
    if (!sessionStorage.getItem("completed_STATE")) {
      setInfoStep(INFO_STEPS.STATE);
      return;
    }
    if (!sessionStorage.getItem("completed_ADDRESS")) {
      setInfoStep(INFO_STEPS.ADDRESS);
      return;
    }
    if (!sessionStorage.getItem("completed_LOSS")) {
      setInfoStep(INFO_STEPS.LOSS);
      return;
    }
    setInfoStep(INFO_STEPS.CONFIRM);
  }, []);

  if (infoStep === INFO_STEPS.CONFIRM) {
    return <FinalConfirmation profile={profile} appointments={appointments} />;
  }

  const isCompleted = (key) =>
    sessionStorage.getItem(`completed_${key}`) === "true";

  return (
    <Grid
      sx={{
        display: "flex",
        justifyContent: "center",
        width: "100%",
        mt: "16px",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <Grid sx={{ width: "100%", maxWidth: { xs: "100%", sm: "440px" } }}>
        <Grid
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "12px",
            flexDirection: "column",
            mb: 2,
            textAlign: "center",
          }}
        >
          <Typography
            className={classes.cardHeader}
            sx={{
              fontSize: 24,
              fontWeight: "bold",
              textAlign: "center",
            }}
          >
            {t("quote.fewMoreItems")}
          </Typography>

          <Typography
            sx={{
              fontSize: 18,
            }}
          >
            {t("quote.finalizeAppointments")}
          </Typography>
        </Grid>
        <CardWrapper
          title={t("profile.stateID")}
          description={t("quote.stateIdDescription")}
          open={infoStep === INFO_STEPS.STATE}
          footer={t("quote.haveAnId")}
          completed={isCompleted("STATE")}
        >
          <StateId
            potentionInfoClient={potentionInfoClient}
            profile={profile}
            loading={isStatesLoading}
            stateData={stateData}
            stateList={stateList}
            onNext={() => completeStep("STATE", INFO_STEPS.ADDRESS)}
          />
        </CardWrapper>

        <CardWrapper
          title={t("quote.homeAddress")}
          open={infoStep === INFO_STEPS.ADDRESS}
          completed={isCompleted("ADDRESS")}
        >
          <Address
            regionId={regionId}
            regionsList={regionsList}
            countryData={countryData}
            countries={localeCountries}
            setRegionId={setRegionId}
            localRegions={localRegions}
            profile={profile}
            setSelectedStateRegionId={setSelectedStateRegionId}
            countyList={countyList}
            setCountyList={setCountyList}
            setRegionsList={setRegionsList}
            selectedStateRegionId={selectedStateRegionId}
            setIsLoadedNewzealandApi={setIsLoadedNewzealandApi}
            isLoadedNewzealandApi={isLoadedNewzealandApi}
            clientData={clientData}
            onNext={() => completeStep("ADDRESS", INFO_STEPS.LOSS)}
          />
        </CardWrapper>

        <CardWrapper
          title={t("quote.lossProtection")}
          open={infoStep === INFO_STEPS.LOSS}
          completed={isCompleted("LOSS")}
        >
          <LossProtection
            profile={profile}
            onNext={() => completeStep("LOSS", INFO_STEPS.CONFIRM)}
          />
        </CardWrapper>
      </Grid>
    </Grid>
  );
};

Information.propTypes = {
  getRegionId: PropTypes.func.isRequired,
  loadStates: PropTypes.func.isRequired,
  loadRegions: PropTypes.func.isRequired,
  loadAppointments: PropTypes.func.isRequired,
  appointments: PropTypes.array,
  states: PropTypes.array.isRequired,
  potentionInfoClient: PropTypes.object,
  loadProfile: PropTypes.func,
  profile: PropTypes.array,
};

function mapStateToProps(state) {
  return {
    states: state.states,
    appointments: state.appointments,
    profile: state.profile,
  };
}

const mapDispatchToProps = {
  loadStates,
  getRegionId,
  loadRegions,
  loadAppointments,
  loadProfile,
};

export default connect(mapStateToProps, mapDispatchToProps)(Information);
