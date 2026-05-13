import React from "react";
import Grid from "@mui/material/Grid";
import makeStyles from "@mui/styles/makeStyles";
import Typography from "@mui/material/Typography";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import Button from "@mui/material/Button";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import Cookies from "universal-cookie";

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

const MyAccountRedirect = () => {
  const classes = useStyles();
  const { t } = useTranslation();
  const cookies = new Cookies();

  return (
    <Grid
      sx={{
        display: "flex",
        justifyContent: "center",
        maxWidth: "420px",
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
                flexDirection: "column",
              }}
            >
              <Grid item>
                <EventAvailableIcon
                  sx={{ fontSize: "57px", color: "#76bc21" }}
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
                  {t("quote.installedScheduled")}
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
                <Typography
                  sx={{
                    fontSize: "16px",
                    textAlign: "center",
                  }}
                >
                  {t("quote.installedScheduledDescription")}
                </Typography>

                {/* <Button
                  size="small"
                  variant="contained"
                  component="a"
                  // href={`${process.env.CP_URL}/account/login`}
                  sx={{ height: 35, mt: 2, mb: 2, px: 2, width: "100%" }}
                  onClick={(e) => {
                    e.preventDefault();
                    cookies.remove("lifesaferUser", { path: "/" });
                    window.location.assign(
                      `${process.env.CP_URL}/account/login`,
                    );
                  }}
                >
                  {t("quote.myAccountLogin")}
                </Button> */}

                <Button
                  size="small"
                  variant="contained"
                  sx={{ height: 35, mt: 2, mb: 2, px: 2, width: "100%" }}
                  onClick={() => {
                    cookies.remove("lifesaferUser", { path: "/" });

                    window.location.href = `${process.env.CP_URL}/account/login`;
                  }}
                >
                  {t("quote.myAccountLogin")}
                </Button>

                {/* <Button
                  size="small"
                  variant="contained"
                  width="100%"
                  sx={{
                    height: 35,
                    mt: 2,
                    mb: 2,
                    px: 2,
                    width: "100%",
                  }}
                  component="a"
                  href={`${process.env.CP_URL}/account/login`}
                >
                  {t("quote.myAccountLogin")}
                </Button> */}
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Grid>
  );
};

MyAccountRedirect.propTypes = {
  potentionInfoClient: PropTypes.object,
};

export default MyAccountRedirect;
