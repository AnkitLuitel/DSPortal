import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { GreenButton } from "../_helpers/customMUI";
import { makeStyles } from "@mui/styles";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";

const useStyles = makeStyles({
  chatWrapper: {
    backgroundColor: "rgba(109, 169, 179, 0.1)",
    padding: 10,
    borderRadius: 5,
    fontSize: "0.9rem",
    color: "#585858",
    fontWeight: "medium",
    position: "relative",
    textAlign: "left",
    width: 300,
  },
  chatArrow: {
    width: 0,
    height: 0,
    borderLeft: "8px solid transparent",
    borderRight: "8px solid transparent",
    borderBottom: "8px solid rgba(109, 169, 179, 0.1)",
    position: "absolute",
    left: 140,
    top: "-7px",
  },
});

function ErrorFallback({ error, resetErrorBoundary }) {
  console.error(error);
  // Call resetErrorBoundary() to reset the error boundary and retry the render.
  const classes = useStyles();
  const { t } = useTranslation();

  return (
    <div role="alert">
      <Grid
        container
        direction="column"
        justifyContent="center"
        alignItems="center"
        style={{ paddingTop: 100 }}
      >
        <Grid
          item
          style={{
            height: 220,
            width: 220,
            backgroundColor: "rgba(109, 169, 179, 0.3)",
            borderRadius: "50%",
            boxShadow: "1px 1px 2px 1px rgba(89, 89, 89, 0.5)",
          }}
        >
          <img
            src={`../../src/_images/Lili_Confused.gif`}
            alt="Loading..."
            style={{
              width: 220,
              height: 220,
              borderRadius: "51%",
            }}
          />
        </Grid>
        <Grid item style={{ paddingTop: 8 }}>
          <div className={classes.chatWrapper}>
            <div className={classes.chatArrow} />
            <Typography>{t("help.errorMessage")}</Typography>
          </div>
        </Grid>
        <Grid item style={{ paddingTop: 12 }}>
          <GreenButton
            size="small"
            variant="contained"
            onClick={resetErrorBoundary}
          >
            {t("help.tryAgain")}
          </GreenButton>
        </Grid>
      </Grid>
    </div>
  );
}

ErrorFallback.propTypes = {
  error: PropTypes.object,
  resetErrorBoundary: PropTypes.func,
};

export default ErrorFallback;
