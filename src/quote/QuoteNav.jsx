import React from "react";
import Grid from "@mui/material/Grid";
import makeStyles from "@mui/styles/makeStyles";
// import { Link as RouterLink } from "react-router-dom";
import LanguageSelector from "../../src/_components/LanguageSelector";
import Toolbar from "@mui/material/Toolbar";
import AppBar from "@mui/material/AppBar";
import PhoneIphoneIcon from "@mui/icons-material/PhoneIphone";
import Button from "@mui/material/Button";
import PropTypes from "prop-types";
import { useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";

const useStyles = makeStyles((theme) => ({
  menuButton: {
    [theme.breakpoints.up("md")]: { display: "none" },
    [theme.breakpoints.up("sm")]: {
      marginRight: theme.spacing(2),
    },
    [theme.breakpoints.down("sm")]: {
      marginRight: 0,
    },
  },
  badgeColor: { backgroundColor: "#d1495b" },
  logo: {
    [theme.breakpoints.up("sm")]: {
      width: 168,
      height: 34,
    },
    [theme.breakpoints.down("sm")]: {
      width: 109,
      height: 22,
    },
  },
  logoISA: {
    [theme.breakpoints.up("sm")]: {
      width: 160,
      height: 61,
      objectFit: "contain",
    },
    [theme.breakpoints.down("sm")]: {
      width: 109,
      height: 50,
    },
  },
}));
const QuoteNav = ({ potentionInfoClient }) => {
  const classes = useStyles();
  const theme = useTheme();
  const phoneNumber =
    potentionInfoClient?.deviceType === "ISA"
      ? "(833) 396-8034"
      : "(855) 221-0171";
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <AppBar
      position="fixed"
      className={classes.appBar}
      style={{ backgroundColor: "white" }}
      elevation={2}
    >
      <Toolbar>
        <Grid
          container
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexShrink: 0,
            flexWrap: "nowrap",
          }}
        >
          <Grid item>
            <Grid>
              {potentionInfoClient?.deviceType === "ISA" ? (
                <img
                  className={classes.logoISA}
                  src={"./src/_images/LS_ISA.png"}
                  alt="LifeSafer"
                />
              ) : (
                <img
                  className={classes.logo}
                  src={"./src/_images/LogoLimited.png"}
                  alt="LifeSafer"
                />
              )}
            </Grid>
          </Grid>

          <Grid
            item
            sx={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "end",
              gap: isMobile ? "0px" : "32px",
            }}
            // sx={{ display: { xs: "block", sm: "none" } }}
          >
            <Grid>
              <Button
                type="submit"
                size="small"
                variant="outlined"
                // color="primary"
                startIcon={<PhoneIphoneIcon />}
                style={{
                  height: 35,
                  width: "max-content",
                  marginRight: "10px",
                }}
                component="a"
                href={`tel:${phoneNumber}`}
              >
                {phoneNumber}
              </Button>
            </Grid>

            <Grid>
              <LanguageSelector />
            </Grid>
          </Grid>
        </Grid>
      </Toolbar>
    </AppBar>
  );
};

QuoteNav.propTypes = {
  potentionInfoClient: PropTypes.object,
};

export default QuoteNav;
