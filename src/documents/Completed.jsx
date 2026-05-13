import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import { useTranslation } from "react-i18next";

import CompletedRows from "./CompletedRows.jsx";

import makeStyles from "@mui/styles/makeStyles";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";

const useStyles = makeStyles((theme) => ({
  root: {
    display: "flex",
    flexGrow: 1,
    [theme.breakpoints.up("sm")]: { paddingTop: theme.spacing(1) },
    [theme.breakpoints.down("sm")]: { paddingTop: theme.spacing(1) },
  },
  toolbar: theme.mixins.toolbar,
  content: {
    flexGrow: 1,
    [theme.breakpoints.up("sm")]: {
      padding: theme.spacing(3),
    },
    [theme.breakpoints.down("sm")]: {
      paddingTop: theme.spacing(3),
      padding: theme.spacing(1),
    },
  },
  mainGrids: {
    [theme.breakpoints.up("sm")]: {
      padding: theme.spacing(1),
    },
    [theme.breakpoints.down("sm")]: {
      paddingTop: theme.spacing(1),
      paddingRight: theme.spacing(1),
      paddingBottom: theme.spacing(2),
      paddingLeft: theme.spacing(1),
    },
  },
  cardHeader: {
    variant: "h1",
    fontSize: 20,
    fontWeight: 600,
  },
  headerStyling: {
    backgroundColor: "#1c355e",
    textAlign: "center",
    [theme.breakpoints.up("sm")]: { height: 44 },
    [theme.breakpoints.down("sm")]: { height: 36 },
  },
  typoStyling: {
    color: "#fff",
    [theme.breakpoints.up("sm")]: { fontSize: 20, paddingTop: 7 },
    [theme.breakpoints.down("sm")]: { fontSize: 18, paddingTop: 5 },
  },
  hideSmItem: { [theme.breakpoints.down("sm")]: { display: "none" } },
}));

function Completed({ viewCompleted, user, documents }) {
  const classes = useStyles();
  const { t } = useTranslation();
  const [completedList, setCompletedList] = useState([
    { CurrentState: "Undefined" },
  ]);
  const [downloadingCompletedDoc, setDownloadingCompletedDoc] = useState(false);

  useEffect(() => {
    if (
      documents !== null &&
      documents !== undefined &&
      documents[0] !== undefined
    ) {
      if (
        documents[0].CurrentState !== "Undefined" &&
        documents[0].CurrentState !== "None"
      ) {
        let copmletedDocuments = documents.filter((x) => x.complete === true);

        if (copmletedDocuments.length === 0) {
          setCompletedList([{ CurrentState: "None" }]);
        } else {
          setCompletedList(copmletedDocuments);
        }
      }
    }
  }, [documents]);

  const handleViewClick = (fileName, filePath) => {
    setDownloadingCompletedDoc(true);
    viewCompleted(fileName, filePath);
  };

  return (
    <div className={classes.root}>
      <Grid container direction="column">
        <Grid item className={classes.mainGrids}>
          <Typography className={classes.cardHeader}>
            {t("documents.Completed")}
          </Typography>
          {completedList === undefined ||
          completedList[0].CurrentState === "Undefined" ||
          completedList[0].CurrentState === "None" ||
          completedList.length === 0 ? null : (
            <>
              <Grid container className={classes.headerStyling}>
                <Grid item xs={4} sm={3}>
                  <Typography color="secondary" className={classes.typoStyling}>
                    {t("documents.formHeader")}
                  </Typography>
                </Grid>
                <Grid item xs={4} sm={3} className={classes.hideSmItem}>
                  <Typography color="secondary" className={classes.typoStyling}>
                    {t("documents.infoHeader")}
                  </Typography>
                </Grid>
                <Grid item xs={4} sm={3} className={classes.hideSmItem}>
                  <Typography color="secondary" className={classes.typoStyling}>
                    {t("documents.viewHeader")}
                  </Typography>
                </Grid>
              </Grid>
              <CompletedRows
                items={completedList}
                viewClick={handleViewClick}
                downloadingCompletedDoc={downloadingCompletedDoc}
                user={user}
              />
            </>
          )}
        </Grid>
      </Grid>
    </div>
  );
}

Completed.propTypes = {
  viewCompleted: PropTypes.func.isRequired,
  user: PropTypes.object.isRequired,
  documents: PropTypes.array.isRequired,
};

function mapStateToProps(state) {
  return {
    documents: state.documents,
  };
}

const mapDispatchToProps = {
  // resetCompletedDocument,
};

export default connect(mapStateToProps, mapDispatchToProps)(Completed);
