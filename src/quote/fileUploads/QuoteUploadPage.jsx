import React, { useState, useEffect } from "react";
import FileUpload from "../fileUploads/FileUpload";
import UploadStatusInfo from "../fileUploads/UploadStatusInfo";
import PropTypes from "prop-types";

const QuoteUploadPage = ({ setScheduleOpen, setStep, potentionInfoClient }) => {
  const storageKey = `quoteUpload_${potentionInfoClient?.priceQuoteID}`;

  const [uploaded, setUploaded] = useState(() => {
    return sessionStorage.getItem(storageKey) === "true";
  });

  useEffect(() => {
    sessionStorage.setItem(storageKey, uploaded);
  }, [uploaded, storageKey]);

  return (
    <>
      {!uploaded ? (
        <FileUpload
          setUploaded={setUploaded}
          setScheduleOpen={setScheduleOpen}
          setStep={setStep}
          potentionInfoClient={potentionInfoClient}
        />
      ) : (
        <UploadStatusInfo />
      )}
    </>
  );
};

QuoteUploadPage.propTypes = {
  setScheduleOpen: PropTypes.func,
  setStep: PropTypes.func,
  potentionInfoClient: PropTypes.object,
};

export default QuoteUploadPage;
