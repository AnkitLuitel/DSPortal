import React, { useState } from "react";
import Grid from "@mui/material/Grid";
import makeStyles from "@mui/styles/makeStyles";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Exclamation from "../_images/Exclamation.png";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { SquareGreenButton } from "../_helpers/customMUI";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

const useStyles = makeStyles((theme) => ({
  expireParent: {
    [theme.breakpoints.up("sm")]: {
      padding: theme.spacing(4),
    },
  },
  cardHeader: {
    variant: "h1",
    fontSize: 20,
    fontWeight: 600,
  },
}));

const RecentExpire = ({ setStep, potentionInfoClient, setQuoteStatus }) => {
  const classes = useStyles();
  const { t } = useTranslation();
  const [value, setValue] = useState("");
  const [invalidAttempts, setInvalidAttempts] = useState(0);

  const handleZipClick = () => {
    if (value === potentionInfoClient?.clientZipCode) {
      setQuoteStatus("ACTIVE");

      const lastStep = sessionStorage.getItem("lastActiveQuoteStep") || "Info";

      setStep(lastStep);
    } else {
      const attempts = invalidAttempts + 1;
      setInvalidAttempts(attempts);

      if (attempts >= 3) {
        setQuoteStatus("NO_QUOTE");
      }
    }
  };

  return (
    <Grid
      sx={{
        display: "flex",
        justifyContent: "center",
        maxWidth: {xs: "100%", sm: "440px"},
      }}
    >
      <Grid className={classes.expireParent}>
        <Grid container direction="column">
          <Grid item>
            <Grid
              container
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Grid item>
                <img
                  src={Exclamation}
                  alt="Schedule"
                  style={{ width: "auto", height: "100px" }}
                />
              </Grid>

              <Grid item>
                <Typography
                  className={classes.cardHeader}
                  style={{
                    fontSize: 24,
                    fontWeight: "bold",
                    textAlign: "center",
                  }}
                >
                  {t("quote.recentExpireTitle")}
                </Typography>
              </Grid>

              <Grid
                item
                style={{
                  marginTop: "4px",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  width: "100%",
                  gap: "4px",
                  paddingX: "32px",
                  flexDirection: "column",
                }}
              >
                <Grid sx={{ marginTop: "16px", width: "100%", px: "16px" }}>
                  <Typography
                    sx={{
                      fontSize: "16px",
                      textAlign: "center",
                    }}
                  >
                    {t("quote.recentExpireDescription")}{" "}
                    <u>
                      <b>{t("quote.recentExpireDescription2")}</b>
                    </u>
                  </Typography>
                </Grid>

                <Grid>
                  <Grid
                    sx={{
                      mt: "8px",
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                    }}
                  >
                    <TextField
                      value={value}
                      onChange={(e) => {
                        const numericValue = e.target.value.replace(/\D/g, "");
                        if (numericValue.length <= 5) {
                          setValue(numericValue);
                        }
                      }}
                      variant="standard"
                      margin="dense"
                      size="small"
                      id="zip"
                      label={t("Zipcode")}
                      autoFocus
                      inputProps={{
                        inputMode: "numeric",
                        pattern: "[0-9]*",
                        maxLength: 5,
                      }}
                      style={{
                        backgroundColor: "rgba(255,255,255,0.7)",
                        width: 180,
                        marginBottom: 12,
                      }}
                    />

                    <SquareGreenButton
                      size="small"
                      variant="contained"
                      disabled={value.length !== 5}
                      onClick={handleZipClick}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && value.length === 5) {
                          handleZipClick();
                        }
                      }}
                      sx={{
                        height: "40px !important",
                        width: "40px !important",
                        minWidth: "40px !important",
                        fontWeight: 500,
                        fontSize: "15px",
                        background: "#76bc21",
                      }}
                    >
                      <ArrowForwardIcon sx={{ color: "#fff" }} />
                    </SquareGreenButton>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Grid>
  );
};

RecentExpire.propTypes = {
  setStep: PropTypes.func,
  potentionInfoClient: PropTypes.object,
  setQuoteStatus: PropTypes.func,
};

export default RecentExpire;
