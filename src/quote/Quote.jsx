import React, { useState, useEffect } from "react";
import { connect } from "react-redux";
import { useParams } from "react-router-dom";
import PropTypes from "prop-types";
import { styled } from "@mui/material/styles";
import LinearProgress, {
  linearProgressClasses,
} from "@mui/material/LinearProgress";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";

import Info from "./Info";
import ScheduleInfo from "./ScheduleInfo";
import RecentExpire from "./RecentExpire";
import NoQuote from "./NoQuote";
import Information from "./informations/Information";
import QuoteUploadPage from "./fileUploads/QuoteUploadPage";
import QuoteNav from "./QuoteNav";
import PriceMatch from "./PriceMatch";
import MyAccountRedirect from "./MyAccountRedirect";
import SalesChatFab from "./SalesChatFab";

import { loadPriceQuoteDetails } from "../_redux/actions/appointmentActions";
import { loadProfile } from "../_redux/actions/profileActions";
import { BarLoader } from "@/_components";
import Cookies from "universal-cookie";

const BorderLinearProgress = styled(LinearProgress)(({ theme }) => ({
  height: 10,
  borderRadius: 5,
  [`&.${linearProgressClasses.colorPrimary}`]: {
    backgroundColor:
      theme.palette.mode === "dark"
        ? theme.palette.grey[800]
        : theme.palette.grey[200],
  },
  [`& .${linearProgressClasses.bar}`]: {
    borderRadius: 5,
    backgroundColor: "#76bc21",
  },
}));

const Quote = ({ profile, loadProfile, loadPriceQuoteDetails }) => {
  const { t } = useTranslation();
  const { quoteGUID } = useParams();
  const cookies = new Cookies();

  const [potentionInfoClient, setPotentionInfoClient] = useState(() => {
    const cached = sessionStorage.getItem("potentionInfoClient");
    return cached ? JSON.parse(cached) : null;
  });

  const [quoteData, setQuoteData] = useState(null);
  const [quoteStatus, setQuoteStatus] = useState("");
  const [step, setStep] = useState(() => sessionStorage.getItem("quoteStep"));
  const [isLoading, setIsLoading] = useState(true);
  const [clientDataReady, setClientDataReady] = useState(false);

  const clientData = JSON.parse(sessionStorage.getItem("clientData"));
  const profileName = [profile?.[0]?.firstName, profile?.[0]?.lastName]
    .filter(Boolean)
    .join(" ");
  const clientName = profileName || potentionInfoClient?.clientName || "";

  const isTokenAvailable = cookies.get("lifesaferUser");

  useEffect(() => {
    const fetchQuoteDetails = async () => {
      if (!quoteGUID) return;
      setIsLoading(true);
      try {
        const tokenResponse = await fetch(
          `${process.env.API_URL}/Appointments/GetPriceQuoteToken?priceQuoteGuid=${quoteGUID}`,
          { method: "GET", headers: { "Content-Type": "application/json" } },
        );
        if (!tokenResponse.ok) throw new Error();
        const tokenData = await tokenResponse.json();
        if (!tokenData?.token) throw new Error();

        const user = cookies.get("lifesaferUser") || {};
        cookies.set(
          "lifesaferUser",
          { ...user, jwtToken: tokenData.token },
          { path: "/" },
        );

        const quoteDetails = await loadPriceQuoteDetails(quoteGUID);

        if (quoteDetails?.length === 0) {
          setQuoteStatus("NO_QUOTE");
          setPotentionInfoClient(null);
          return;
        }
        setPotentionInfoClient(quoteDetails);
        sessionStorage.setItem(
          "potentionInfoClient",
          JSON.stringify(quoteDetails),
        );
      } catch {
        setQuoteStatus("NO_QUOTE");
        setStep(null);
        sessionStorage.removeItem("lastActiveQuoteStep");
      } finally {
        setIsLoading(false);
      }
    };
    fetchQuoteDetails();
  }, [quoteGUID]);

  useEffect(() => {
    if (!potentionInfoClient) {
      setQuoteStatus("NO_QUOTE");
      return;
    }

    const expiration = new Date(potentionInfoClient?.priceQuoteExpirationDate);
    const now = new Date();

    if (expiration < now) {
      setQuoteStatus("EXPIRED");
      return;
    }

    setQuoteStatus("ACTIVE");
    setQuoteData(potentionInfoClient);

    switch (potentionInfoClient?.quoteStatus) {
      case "Scheduled":
        setStep("MyAccountRedirect");
        break;
      case "Accepted":
        setStep("Schedule");
        break;
      case "Match":
        setStep("PriceMatch");
        break;
      case "Open":
      default:
        setStep("Info");
        break;
    }
  }, [potentionInfoClient]);

  useEffect(() => {
    if (step) sessionStorage.setItem("quoteStep", step);
    if (quoteStatus === "ACTIVE" && step)
      sessionStorage.setItem("lastActiveQuoteStep", step);
  }, [step, quoteStatus]);

  useEffect(() => {
    const handlePopState = () => {
      const lastStep = sessionStorage.getItem("lastActiveQuoteStep") || "Info";
      setStep(lastStep);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if (!potentionInfoClient?.clientID && !isTokenAvailable) return;
    if (potentionInfoClient?.clientID) {
      loadProfile(potentionInfoClient?.clientID).then(() => {
        const merged = { ...(clientData || {}), ...(profile?.[0] || {}) };
        sessionStorage.setItem("clientData", JSON.stringify(merged));
        setClientDataReady(true);
      });
    }
  }, [potentionInfoClient?.clientID]);

  if (isLoading) {
    return (
      <Grid
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          width: "100%",
          height: "100vh",
        }}
      >
        <BarLoader />
      </Grid>
    );
  }

  return (
    <Grid
      sx={{
        display: "flex",
        justifyContent: "center",
        width: "100%",
        marginBottom: "40px",
      }}
    >
      <Grid>
        <QuoteNav potentionInfoClient={potentionInfoClient} />
      </Grid>

      <Grid
        sx={{
          marginTop: "88px",
          display: "flex",
          justifyContent: "center",
          flexDirection: "column",
          alignItems: "center",
          paddingX: "12px",
          width: "100%",
        }}
      >
        {step === "Info" && quoteStatus === "ACTIVE" && (
          <Grid
            sx={{
              display: "flex",
              justifyContent: "center",
              gap: "10px",
              width: "96%",
            }}
          >
            {["quote.info", "quote.pricing", "quote.scheduling"].map(
              (label, index) => (
                <Grid key={index} sx={{ textAlign: "center", width: "100%" }}>
                  <BorderLinearProgress
                    variant="determinate"
                    value={index < 2 ? 100 : 0}
                  />
                  <Typography
                    sx={{
                      fontSize: "14px",
                      fontWeight: "bold",
                      marginTop: "4px",
                      textTransform: "uppercase",
                    }}
                  >
                    {t(label)}
                  </Typography>
                </Grid>
              ),
            )}
          </Grid>
        )}

        {quoteStatus === "ACTIVE" && (
          <>
            {step === "Info" && (
              <Info
                pricing={potentionInfoClient}
                potentionInfoClient={potentionInfoClient}
                setStep={setStep}
                setQuoteStatus={setQuoteStatus}
                setIsLoading={setIsLoading}
              />
            )}
            {step === "Schedule" && (
              <ScheduleInfo
                setStep={setStep}
                step={step}
                potentionInfoClient={potentionInfoClient}
              />
            )}
            {step === "Information" && clientDataReady && (
              <Information
                potentionInfoClient={potentionInfoClient}
                appointment={quoteData}
              />
            )}
            {step === "QuoteUpload" && (
              <QuoteUploadPage
                potentionInfoClient={potentionInfoClient}
                setStep={setStep}
              />
            )}
            {step === "PriceMatch" && (
              <PriceMatch
                potentionInfoClient={potentionInfoClient}
                setStep={setStep}
              />
            )}
            {step === "MyAccountRedirect" && (
              <MyAccountRedirect
                potentionInfoClient={potentionInfoClient}
                setStep={setStep}
              />
            )}
          </>
        )}

        {quoteStatus === "EXPIRED" && (
          <RecentExpire
            potentionInfoClient={potentionInfoClient}
            setStep={setStep}
            setQuoteStatus={setQuoteStatus}
          />
        )}

        {quoteStatus === "NO_QUOTE" && (
          <NoQuote potentionInfoClient={potentionInfoClient} />
        )}
      </Grid>

      <SalesChatFab
        clientName={clientName}
        clientId={potentionInfoClient?.clientID}
      />
    </Grid>
  );
};

Quote.propTypes = {
  profile: PropTypes.array.isRequired,
  loadProfile: PropTypes.func.isRequired,
  loadPriceQuoteDetails: PropTypes.func.isRequired,
};

const mapStateToProps = (state) => ({
  profile: state.profile,
  quotesToken: state.quotesToken,
  quotes: state.quotes,
});

const mapDispatchToProps = { loadProfile, loadPriceQuoteDetails };

export default connect(mapStateToProps, mapDispatchToProps)(Quote);
