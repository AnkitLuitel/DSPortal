import React, { useEffect } from "react";
import { Route, Switch, Redirect, useLocation } from "react-router-dom";
import PropTypes from "prop-types";
import Cookies from "universal-cookie";
// import { useTranslation } from "react-i18next";
import { Copyright, Policies } from "@/_components";
import LanguageSelector from "../_components/LanguageSelector";
import Login from "./Login";
import VerifyEmail from "./VerifyEmail";
import ForgotPassword from "./ForgotPassword";
import ResetPassword from "./ResetPassword";
import Transfer from "./Transfer";
import { styled, useTheme } from "@mui/material/styles";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
// import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import LifeSaferLogo from "@/_images/lifesaferiaLogo.png";
const AccountRoot = styled(Grid)(() => ({
  height: "100vh",
  width: "100%",
}));
const LoginWrapper = styled("div")(({ theme }) => ({
  alignItems: "center",
  display: "flex",
  flexDirection: "column",
  margin: theme.spacing(6, 4, 0),
  [theme.breakpoints.down("sm")]: {
    margin: theme.spacing(4, 2, 0),
  },
}));
const StyledLogo = styled("img")(() => ({
  width: 300,
  height: "auto",
}));
const CarouselHolder = styled(Grid)(({ theme }) => ({
  backgroundColor: "#6da9b3",
  [theme.breakpoints.down("sm")]: {
    display: "none",
  },
}));
const LanguageSelectorHolder = styled(Grid, {
  shouldForwardProp: (prop) => prop !== "isSmall",
})(({ isSmall }) => ({
  marginLeft: isSmall ? 0 : 0,
  paddingRight: isSmall ? 4 : 0,
}));
function Account({ history, match }) {
  const { path } = match;
  const { pathname } = useLocation();
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down("md"));
  const cookies = new Cookies();
  const user = cookies.get("lifesaferUser");
  // const { t } = useTranslation();
  const source = pathname.slice(9, 17);
  document.title = "LifeSafer - My Account";
  useEffect(() => {
    // redirect to home if already logged in
    if (
      source !== "transfer" &&
      user !== undefined &&
      user.jwtToken !== undefined &&
      user.jwtToken !== null &&
      user.jwtToken.length > 20
    ) {
      history.push("/");
    } else if (source === "transfer") {
      // redirect to Transfer to handle silent entry from Client Enrollment
      let enrollmentCode = pathname.split("/").pop();
      if (enrollmentCode !== undefined) {
        cookies.set("ceCode", JSON.stringify(enrollmentCode), {
          path: "/",
          sameSite: "strict",
        });
        history.push(path + "/transfer");
      } else {
        cookies.remove("ceCode");
        history.push("/");
      }
    }
  }, []);
  return (
    <AccountRoot container component="main">
      {source === "transfer" ? (
        <Switch>
          <Route exact path={`${path}/transfer`} component={Transfer} />
        </Switch>
      ) : (
        <>
          <CarouselHolder
            size={{
              xs: 12,
              sm: 4,
              md: 6,
            }}
          >
             Ankit in progress project setup done ticket
          </CarouselHolder>
          <Grid
            component={Paper}
            elevation={6}
            square
            size={{
              xs: 12,
              sm: 8,
              md: 6,
            }}
          >
            <Grid
              container
              sx={{
                flexDirection: "row",
                width: "100%",
                justifyContent: isSmall ? "center" : "flex-end",
                alignItems: "end",
              }}
            >
              <LanguageSelectorHolder isSmall={isSmall}>
                <LanguageSelector />
              </LanguageSelectorHolder>
            </Grid>
            <LoginWrapper>
              <StyledLogo src={LifeSaferLogo} alt="LifeSafer" />
              <Switch>
                <Route exact path={`${path}/login`} component={Login} />
                <Route
                  exact
                  path={`${path}/verify-email`}
                  component={VerifyEmail}
                />
                <Route
                  exact
                  path={`${path}/forgot-password`}
                  component={ForgotPassword}
                />
                <Route
                  exact
                  path={`${path}/reset-password`}
                  component={ResetPassword}
                />
                <Redirect from="*" to={`${path}/login`} />
              </Switch>
            </LoginWrapper>
            <Grid
              container
              style={{
                paddingTop: 15,
              }}
              sx={{
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "column",
              }}
            >
              <Grid>
                <Policies />
              </Grid>
              <Grid>
                <Copyright />
              </Grid>
            </Grid>
          </Grid>
        </>
      )}
    </AccountRoot>
  );
}
Account.propTypes = {
  history: PropTypes.object,
  match: PropTypes.object.isRequired,
};
export default Account;
