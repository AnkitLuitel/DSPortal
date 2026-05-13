import React from "react";
import Grid from "@mui/material/Grid";
import makeStyles from "@mui/styles/makeStyles";
import Typography from "@mui/material/Typography";
import Exclamation from "../_images/Exclamation.png";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import Button from "@mui/material/Button";
import PhoneIphoneIcon from "@mui/icons-material/PhoneIphone";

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

const PriceMatch = (potentionInfoClient) => {
  const classes = useStyles();
  const { t } = useTranslation();
  const phoneNumber =
    potentionInfoClient?.potentionInfoClient?.deviceType === "ISA"
      ? "(833) 396-8034"
      : "(855) 221-0171";

  return (
    <Grid
      sx={{
        // marginTop: "80px",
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
                  {t("quote.reviewingQuote")}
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
                  {t("quote.reviewingQuoteDescription")}
                </Typography>

                <Button
                  size="small"
                  variant="contained"
                  width="100%"
                  startIcon={<PhoneIphoneIcon />}
                  sx={{
                    height: 35,
                    mt: 2,
                    mb: 2,
                    px: 2,
                    width: "100%",
                  }}
                  component="a"
                  href={`tel:${phoneNumber}`}
                >
                  {phoneNumber}
                </Button>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Grid>
  );
};

PriceMatch.propTypes = {
  potentionInfoClient: PropTypes.object,
};

export default PriceMatch;
